import requests
import json
import re
from typing import List, Dict
from config import OPENROUTER_API_KEY

class AIService:
    def __init__(self):
        self.api_key = OPENROUTER_API_KEY
        self.base_url = "https://openrouter.ai/api/v1/chat/completions"
        self.headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        self.model = "anthropic/claude-3-haiku"  # 使用性价比较高的模型
    
    def _make_request(self, messages: List[Dict], max_tokens: int = 1000) -> str:
        """发送请求到OpenRouter API"""
        try:
            payload = {
                "model": self.model,
                "messages": messages,
                "max_tokens": max_tokens,
                "temperature": 0.7
            }
            
            response = requests.post(
                self.base_url,
                headers=self.headers,
                json=payload,
                timeout=30
            )
            
            if response.status_code == 200:
                result = response.json()
                return result['choices'][0]['message']['content']
            else:
                print(f"API请求失败: {response.status_code} - {response.text}")
                return "AI服务暂时不可用，请稍后重试。"
                
        except Exception as e:
            print(f"AI服务错误: {str(e)}")
            return "AI服务暂时不可用，请稍后重试。"
    
    def polish_text(self, text: str) -> str:
        """润色文本"""
        messages = [
            {
                "role": "system",
                "content": "你是一个专业的文本润色助手。请对用户提供的文本进行润色，使其更加流畅、准确、优雅。保持原意不变，只改进表达方式。直接返回润色后的文本，不要添加任何解释。"
            },
            {
                "role": "user",
                "content": f"请润色以下文本：\n\n{text}"
            }
        ]
        
        return self._make_request(messages)
    
    def rewrite_text(self, text: str, style: str = "formal") -> str:
        """改写文本"""
        style_prompts = {
            "formal": "正式、专业的语调",
            "casual": "轻松、随意的语调",
            "creative": "创意、生动的表达方式"
        }
        
        style_desc = style_prompts.get(style, "正式、专业的语调")
        
        messages = [
            {
                "role": "system",
                "content": f"你是一个专业的文本改写助手。请用{style_desc}重新表达用户提供的文本内容。保持核心意思不变，但要完全改变表达方式。直接返回改写后的文本，不要添加任何解释。"
            },
            {
                "role": "user",
                "content": f"请改写以下文本：\n\n{text}"
            }
        ]
        
        return self._make_request(messages)
    
    def generate_tags(self, content: str) -> List[str]:
        """生成标签"""
        if not content or len(content.strip()) < 10:
            return []
        
        messages = [
            {
                "role": "system",
                "content": "你是一个智能标签生成助手。根据文本内容生成3-5个相关的标签。标签应该简洁、准确地概括文本的主题和关键概念。请只返回标签，用逗号分隔，不要添加任何其他内容。"
            },
            {
                "role": "user",
                "content": f"请为以下文本生成标签：\n\n{content[:500]}"  # 限制长度避免token过多
            }
        ]
        
        response = self._make_request(messages, max_tokens=100)
        
        # 解析标签
        tags = [tag.strip() for tag in response.split(',') if tag.strip()]
        # 清理标签，移除特殊字符
        cleaned_tags = []
        for tag in tags[:5]:  # 最多5个标签
            cleaned_tag = re.sub(r'[^\w\s\u4e00-\u9fff-]', '', tag).strip()
            if cleaned_tag and len(cleaned_tag) <= 20:
                cleaned_tags.append(cleaned_tag)
        
        return cleaned_tags
    
    def semantic_search(self, query: str, notes: List[Dict]) -> List[Dict]:
        """语义搜索"""
        if not notes:
            return []
        
        # 构建搜索上下文
        notes_context = "\n\n".join([
            f"笔记{i+1}(ID:{note['id']}): {note['title']}\n{note['content'][:200]}..."
            for i, note in enumerate(notes[:10])  # 限制数量避免token过多
        ])
        
        messages = [
            {
                "role": "system",
                "content": "你是一个智能搜索助手。根据用户的搜索查询，从提供的笔记中找出最相关的内容。请返回最相关的笔记ID列表，按相关性从高到低排序。只返回ID数字，用逗号分隔，不要添加任何其他内容。"
            },
            {
                "role": "user",
                "content": f"搜索查询: {query}\n\n笔记内容:\n{notes_context}\n\n请返回最相关的笔记ID（最多5个）："
            }
        ]
        
        response = self._make_request(messages, max_tokens=100)
        
        # 解析搜索结果
        try:
            result_ids = [int(id_str.strip()) for id_str in response.split(',') if id_str.strip().isdigit()]
            
            # 根据ID顺序返回笔记
            result_notes = []
            notes_dict = {note['id']: note for note in notes}
            
            for note_id in result_ids:
                if note_id in notes_dict:
                    result_notes.append(notes_dict[note_id])
            
            return result_notes[:5]  # 最多返回5个结果
            
        except Exception as e:
            print(f"搜索结果解析错误: {str(e)}")
            # 如果AI搜索失败，回退到简单的关键词搜索
            return self._fallback_search(query, notes)
    
    def _fallback_search(self, query: str, notes: List[Dict]) -> List[Dict]:
        """回退搜索方法"""
        query_lower = query.lower()
        results = []
        
        for note in notes:
            title_lower = note['title'].lower()
            content_lower = note['content'].lower() if note['content'] else ''
            
            # 计算匹配分数
            score = 0
            if query_lower in title_lower:
                score += 10
            if query_lower in content_lower:
                score += 5
            
            # 检查标签匹配
            if note.get('tags'):
                try:
                    tags = json.loads(note['tags']) if isinstance(note['tags'], str) else note['tags']
                    for tag in tags:
                        if query_lower in tag.lower():
                            score += 3
                except:
                    pass
            
            if score > 0:
                note_copy = dict(note)
                note_copy['search_score'] = score
                results.append(note_copy)
        
        # 按分数排序
        results.sort(key=lambda x: x['search_score'], reverse=True)
        return results[:5]
from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import json
from datetime import datetime
from ai_service import AIService
from database import init_db, get_db_connection
from task_api import task_bp

app = Flask(__name__)
CORS(app)  # 允许跨域请求

# 注册任务管理蓝图
app.register_blueprint(task_bp)

# 初始化数据库
init_db()

# 初始化AI服务
ai_service = AIService()

@app.route('/api/notes', methods=['GET'])
def get_notes():
    """获取所有笔记"""
    conn = get_db_connection()
    notes = conn.execute(
        'SELECT * FROM notes ORDER BY updated_at DESC'
    ).fetchall()
    conn.close()
    
    return jsonify([dict(note) for note in notes])

@app.route('/api/notes', methods=['POST'])
def create_note():
    """创建新笔记"""
    data = request.get_json()
    title = data.get('title', '新笔记')
    content = data.get('content', '')
    
    # 生成AI标签
    tags = ai_service.generate_tags(content) if content else []
    
    conn = get_db_connection()
    cursor = conn.execute(
        'INSERT INTO notes (title, content, tags, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
        (title, content, json.dumps(tags), datetime.now(), datetime.now())
    )
    note_id = cursor.lastrowid
    conn.commit()
    conn.close()
    
    return jsonify({
        'id': note_id,
        'title': title,
        'content': content,
        'tags': tags,
        'created_at': datetime.now().isoformat(),
        'updated_at': datetime.now().isoformat()
    })

@app.route('/api/notes/<int:note_id>', methods=['PUT'])
def update_note(note_id):
    """更新笔记"""
    data = request.get_json()
    title = data.get('title')
    content = data.get('content')
    
    # 如果内容有变化，重新生成标签
    tags = ai_service.generate_tags(content) if content else []
    
    conn = get_db_connection()
    conn.execute(
        'UPDATE notes SET title = ?, content = ?, tags = ?, updated_at = ? WHERE id = ?',
        (title, content, json.dumps(tags), datetime.now(), note_id)
    )
    conn.commit()
    conn.close()
    
    return jsonify({
        'id': note_id,
        'title': title,
        'content': content,
        'tags': tags,
        'updated_at': datetime.now().isoformat()
    })

@app.route('/api/notes/<int:note_id>', methods=['DELETE'])
def delete_note(note_id):
    """删除笔记"""
    conn = get_db_connection()
    conn.execute('DELETE FROM notes WHERE id = ?', (note_id,))
    conn.commit()
    conn.close()
    
    return jsonify({'message': '笔记已删除'})

@app.route('/api/polish', methods=['POST'])
def polish_text():
    """AI润色文本"""
    data = request.get_json()
    text = data.get('text', '')
    
    if not text:
        return jsonify({'error': '文本不能为空'}), 400
    
    polished_text = ai_service.polish_text(text)
    return jsonify({'polished_text': polished_text})

@app.route('/api/rewrite', methods=['POST'])
def rewrite_text():
    """AI改写文本"""
    data = request.get_json()
    text = data.get('text', '')
    style = data.get('style', 'formal')  # formal, casual, creative
    
    if not text:
        return jsonify({'error': '文本不能为空'}), 400
    
    rewritten_text = ai_service.rewrite_text(text, style)
    return jsonify({'rewritten_text': rewritten_text})

@app.route('/api/search', methods=['POST'])
def search_notes():
    """语义搜索笔记"""
    data = request.get_json()
    query = data.get('query', '')
    
    if not query:
        return jsonify({'error': '搜索关键词不能为空'}), 400
    
    # 获取所有笔记
    conn = get_db_connection()
    notes = conn.execute('SELECT * FROM notes').fetchall()
    conn.close()
    
    # 使用AI进行语义搜索
    search_results = ai_service.semantic_search(query, [dict(note) for note in notes])
    
    return jsonify(search_results)

@app.route('/api/tags', methods=['GET'])
def get_all_tags():
    """获取所有标签"""
    conn = get_db_connection()
    notes = conn.execute('SELECT tags FROM notes WHERE tags IS NOT NULL').fetchall()
    conn.close()
    
    all_tags = set()
    for note in notes:
        if note['tags']:
            tags = json.loads(note['tags'])
            all_tags.update(tags)
    
    return jsonify(list(all_tags))

if __name__ == '__main__':
    app.run(debug=True, port=5000)
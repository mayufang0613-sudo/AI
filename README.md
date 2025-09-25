# AI增强记事本应用

## 功能特性

### 核心功能
- 📝 **智能编辑器** - 支持Markdown格式，实时预览
- 🤖 **AI润色改写** - 一键优化文本内容
- 🏷️ **自动标签生成** - AI智能分析内容生成相关标签
- 🔍 **语义搜索** - 基于内容语义的智能搜索
- 💾 **自动保存** - 实时保存，防止数据丢失

### 界面设计
- **三栏布局**
  - 左栏：笔记列表和分类
  - 中栏：Markdown编辑器
  - 右栏：AI功能面板和标签云

### 技术栈
- **前端**: HTML5, CSS3, JavaScript (ES6+)
- **后端**: Python Flask
- **数据库**: SQLite
- **AI服务**: OpenRouter API

## 项目结构
```
notepad-app/
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── app.js
│       ├── editor.js
│       └── api.js
├── backend/
│   ├── app.py
│   ├── models.py
│   ├── ai_service.py
│   └── database.py
├── requirements.txt
└── README.md
```

## 安装和运行

1. 安装依赖
```bash
pip install -r requirements.txt
```

2. 运行后端服务
```bash
cd backend
python app.py
```

3. 打开前端页面
在浏览器中打开 `frontend/index.html`

## 配置

在 `backend/config.py` 中配置 OpenRouter API 密钥。
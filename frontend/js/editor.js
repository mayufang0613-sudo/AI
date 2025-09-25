// 编辑器模块
class MarkdownEditor {
    constructor() {
        this.titleInput = document.getElementById('noteTitle');
        this.contentTextarea = document.getElementById('noteContent');
        this.previewDiv = document.getElementById('markdownPreview');
        this.wordCountSpan = document.getElementById('wordCount');
        this.saveStatusSpan = document.getElementById('saveStatus');
        
        this.currentNote = null;
        this.isModified = false;
        this.autoSaveTimer = null;
        
        this.initializeEditor();
        this.setupEventListeners();
    }

    initializeEditor() {
        // 配置marked.js
        if (typeof marked !== 'undefined') {
            marked.setOptions({
                breaks: true,
                gfm: true,
                sanitize: false,
                highlight: function(code, lang) {
                    // 简单的代码高亮
                    return `<pre><code class="language-${lang}">${code}</code></pre>`;
                }
            });
        }
    }

    setupEventListeners() {
        // 标题输入事件
        this.titleInput.addEventListener('input', () => {
            this.markAsModified();
            this.scheduleAutoSave();
        });

        // 内容输入事件
        this.contentTextarea.addEventListener('input', () => {
            this.updateWordCount();
            this.updatePreview();
            this.markAsModified();
            this.scheduleAutoSave();
        });

        // 标签页切换
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabName = e.target.dataset.tab;
                this.switchTab(tabName);
            });
        });

        // 键盘快捷键
        this.contentTextarea.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });

        // 拖拽支持
        this.contentTextarea.addEventListener('dragover', (e) => {
            e.preventDefault();
        });

        this.contentTextarea.addEventListener('drop', (e) => {
            e.preventDefault();
            this.handleFileDrop(e);
        });
    }

    // 切换标签页
    switchTab(tabName) {
        // 更新按钮状态
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // 更新内容显示
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        
        if (tabName === 'edit') {
            document.getElementById('editTab').classList.add('active');
        } else if (tabName === 'preview') {
            document.getElementById('previewTab').classList.add('active');
            this.updatePreview();
        }
    }

    // 更新Markdown预览
    updatePreview() {
        if (typeof marked === 'undefined') {
            this.previewDiv.innerHTML = '<p>Markdown解析器未加载</p>';
            return;
        }

        const content = this.contentTextarea.value;
        if (!content.trim()) {
            this.previewDiv.innerHTML = '<p class="text-muted">开始写作以查看预览...</p>';
            return;
        }

        try {
            const html = marked.parse(content);
            this.previewDiv.innerHTML = html;
        } catch (error) {
            console.error('Markdown解析错误:', error);
            this.previewDiv.innerHTML = '<p class="text-danger">预览生成失败</p>';
        }
    }

    // 更新字数统计
    updateWordCount() {
        const content = this.contentTextarea.value;
        const wordCount = utils.countWords(content);
        this.wordCountSpan.textContent = wordCount;
    }

    // 标记为已修改
    markAsModified() {
        if (!this.isModified) {
            this.isModified = true;
            this.updateSaveStatus('未保存');
        }
    }

    // 标记为已保存
    markAsSaved() {
        this.isModified = false;
        this.updateSaveStatus('已保存');
    }

    // 更新保存状态
    updateSaveStatus(status) {
        this.saveStatusSpan.textContent = status;
        
        if (status === '已保存') {
            this.saveStatusSpan.style.color = '#28a745';
        } else if (status === '保存中...') {
            this.saveStatusSpan.style.color = '#ffc107';
        } else {
            this.saveStatusSpan.style.color = '#dc3545';
        }
    }

    // 安排自动保存
    scheduleAutoSave() {
        if (this.autoSaveTimer) {
            clearTimeout(this.autoSaveTimer);
        }
        
        this.autoSaveTimer = setTimeout(() => {
            if (this.isModified && this.currentNote) {
                this.autoSave();
            }
        }, 2000); // 2秒后自动保存
    }

    // 自动保存
    async autoSave() {
        if (!this.currentNote || !this.isModified) return;
        
        try {
            this.updateSaveStatus('保存中...');
            
            const noteData = {
                title: this.titleInput.value || '无标题',
                content: this.contentTextarea.value
            };
            
            await api.updateNote(this.currentNote.id, noteData);
            this.markAsSaved();
            
            // 触发笔记列表更新
            window.dispatchEvent(new CustomEvent('noteUpdated', {
                detail: { noteId: this.currentNote.id, ...noteData }
            }));
            
        } catch (error) {
            console.error('自动保存失败:', error);
            this.updateSaveStatus('保存失败');
        }
    }

    // 手动保存
    async save() {
        if (!this.currentNote) {
            return this.saveAsNew();
        }
        
        try {
            this.updateSaveStatus('保存中...');
            
            const noteData = {
                title: this.titleInput.value || '无标题',
                content: this.contentTextarea.value
            };
            
            const updatedNote = await api.updateNote(this.currentNote.id, noteData);
            this.currentNote = updatedNote;
            this.markAsSaved();
            
            notification.success('笔记已保存');
            
            // 触发笔记列表更新
            window.dispatchEvent(new CustomEvent('noteUpdated', {
                detail: updatedNote
            }));
            
            return updatedNote;
            
        } catch (error) {
            console.error('保存失败:', error);
            this.updateSaveStatus('保存失败');
            notification.error('保存失败，请重试');
            throw error;
        }
    }

    // 保存为新笔记
    async saveAsNew() {
        try {
            this.updateSaveStatus('保存中...');
            
            const noteData = {
                title: this.titleInput.value || '无标题',
                content: this.contentTextarea.value
            };
            
            const newNote = await api.createNote(noteData);
            this.currentNote = newNote;
            this.markAsSaved();
            
            notification.success('新笔记已创建');
            
            // 触发笔记列表更新
            window.dispatchEvent(new CustomEvent('noteCreated', {
                detail: newNote
            }));
            
            return newNote;
            
        } catch (error) {
            console.error('创建笔记失败:', error);
            this.updateSaveStatus('保存失败');
            notification.error('创建笔记失败，请重试');
            throw error;
        }
    }

    // 加载笔记
    loadNote(note) {
        this.currentNote = note;
        this.titleInput.value = note.title || '';
        this.contentTextarea.value = note.content || '';
        
        this.updateWordCount();
        this.updatePreview();
        this.markAsSaved();
        
        // 聚焦到编辑器
        this.contentTextarea.focus();
    }

    // 创建新笔记
    newNote() {
        this.currentNote = null;
        this.titleInput.value = '';
        this.contentTextarea.value = '';
        
        this.updateWordCount();
        this.updatePreview();
        this.markAsSaved();
        
        // 聚焦到标题输入框
        this.titleInput.focus();
    }

    // 获取当前内容
    getCurrentContent() {
        return {
            title: this.titleInput.value,
            content: this.contentTextarea.value
        };
    }

    // 获取选中的文本
    getSelectedText() {
        const start = this.contentTextarea.selectionStart;
        const end = this.contentTextarea.selectionEnd;
        return this.contentTextarea.value.substring(start, end);
    }

    // 替换选中的文本
    replaceSelectedText(newText) {
        const start = this.contentTextarea.selectionStart;
        const end = this.contentTextarea.selectionEnd;
        const content = this.contentTextarea.value;
        
        this.contentTextarea.value = content.substring(0, start) + newText + content.substring(end);
        
        // 设置新的光标位置
        this.contentTextarea.selectionStart = start;
        this.contentTextarea.selectionEnd = start + newText.length;
        
        this.updateWordCount();
        this.updatePreview();
        this.markAsModified();
    }

    // 处理键盘快捷键
    handleKeyboardShortcuts(e) {
        // Ctrl+S 保存
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            this.save();
        }
        
        // Ctrl+N 新建
        if (e.ctrlKey && e.key === 'n') {
            e.preventDefault();
            this.newNote();
        }
        
        // Tab键处理
        if (e.key === 'Tab') {
            e.preventDefault();
            const start = this.contentTextarea.selectionStart;
            const end = this.contentTextarea.selectionEnd;
            
            // 插入4个空格
            this.contentTextarea.value = this.contentTextarea.value.substring(0, start) + 
                                       '    ' + 
                                       this.contentTextarea.value.substring(end);
            
            this.contentTextarea.selectionStart = this.contentTextarea.selectionEnd = start + 4;
        }
    }

    // 处理文件拖拽
    handleFileDrop(e) {
        const files = Array.from(e.dataTransfer.files);
        
        files.forEach(file => {
            if (file.type.startsWith('text/')) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const content = event.target.result;
                    this.contentTextarea.value += content;
                    this.updateWordCount();
                    this.updatePreview();
                    this.markAsModified();
                };
                reader.readAsText(file);
            } else if (file.type.startsWith('image/')) {
                // 处理图片文件（这里只是示例，实际需要上传到服务器）
                const imageName = file.name;
                const imageMarkdown = `![${imageName}](path/to/${imageName})`;
                this.replaceSelectedText(imageMarkdown);
            }
        });
    }

    // 检查是否有未保存的更改
    hasUnsavedChanges() {
        return this.isModified;
    }

    // 清理资源
    destroy() {
        if (this.autoSaveTimer) {
            clearTimeout(this.autoSaveTimer);
        }
    }
}

// 创建全局编辑器实例
const editor = new MarkdownEditor();
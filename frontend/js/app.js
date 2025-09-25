// 苹果风格AI记事本应用
class AppleNotepadApp {
    constructor() {
        this.currentView = 'notes';
        this.notes = [];
        this.currentNote = null;
        this.allTags = [];
        this.pomodoroTimer = null;
        this.todoLists = {
            domestic: [],
            overseas: [],
            training: []
        };
        this.currentTodoCategory = 'domestic';
        
        this.initializeApp();
    }

    async initializeApp() {
        try {
            // 初始化导航
            this.initNavigation();
            
            // 初始化各个功能模块
        this.initNotesModule();
        this.initChatModule();
        this.initTaskManagementModule();
        this.initPomodoroModule();
        this.initTodoModule();
        this.initSettingsModule();
        
        // 初始化鼠标跟随动画
        this.initCursorAnimation();
            
            // 加载数据
            await this.loadInitialData();
            
            // 显示默认视图
            this.switchMainView('notes');
            
            this.showNotification('应用初始化完成', 'success');
        } catch (error) {
            console.error('应用初始化失败:', error);
            this.showNotification('应用初始化失败', 'error');
        }
    }

    // 导航系统
    initNavigation() {
        const navItems = document.querySelectorAll('.nav-item');
        const navBtns = document.querySelectorAll('.nav-btn');
        
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const view = item.dataset.view;
                if (view) {
                    this.showView(view);
                }
            });
        });
        
        // 处理顶部导航按钮（笔记/任务管理切换）
        navBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const view = btn.dataset.view;
                if (view) {
                    this.switchMainView(view);
                }
            });
        });
    }

    showView(viewName) {
        // 更新导航状态
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.view === viewName) {
                item.classList.add('active');
            }
        });

        // 隐藏所有视图
        document.querySelectorAll('.view-container').forEach(view => {
            view.classList.remove('active');
        });

        // 显示目标视图
        const targetView = document.getElementById(`${viewName}-view`);
        if (targetView) {
            targetView.classList.add('active');
            this.currentView = viewName;
            
            // 视图特定的初始化
            this.onViewChanged(viewName);
        }
    }

    // 主视图切换（笔记/任务管理）
    switchMainView(viewName) {
        // 更新导航按钮状态
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.view === viewName) {
                btn.classList.add('active');
            }
        });

        // 切换视图容器
        document.querySelectorAll('.view-container').forEach(container => {
            container.classList.remove('active');
        });

        const targetContainer = document.getElementById(`${viewName}View`);
        if (targetContainer) {
            targetContainer.classList.add('active');
        }

        // 切换工具栏按钮
        const newNoteBtn = document.getElementById('newNoteBtn');
        const newTaskBtn = document.getElementById('newTaskBtn');
        
        if (viewName === 'notes') {
            if (newNoteBtn) newNoteBtn.style.display = 'flex';
            if (newTaskBtn) newTaskBtn.style.display = 'none';
        } else if (viewName === 'tasks') {
            if (newNoteBtn) newNoteBtn.style.display = 'none';
            if (newTaskBtn) newTaskBtn.style.display = 'flex';
            
            // 初始化任务管理器（如果还没有初始化）
            if (!window.taskManager) {
                window.taskManager = new TaskManager();
            }
        }

        this.currentView = viewName;
    }

    onViewChanged(viewName) {
        switch (viewName) {
            case 'notes':
                this.refreshNotesView();
                break;
            case 'ai-chat':
                this.refreshChatView();
                break;
            case 'task-management':
                this.refreshTaskManagementView();
                break;
            case 'pomodoro':
                this.refreshPomodoroView();
                break;
            case 'todo':
                this.refreshTodoView();
                break;
            case 'settings':
                this.refreshSettingsView();
                break;
        }
    }

    // 笔记模块
    initNotesModule() {
        // 新建笔记
        const newNoteBtn = document.getElementById('newNoteBtn');
        if (newNoteBtn) {
            newNoteBtn.addEventListener('click', () => this.createNewNote());
        }

        // 保存笔记
        const saveBtn = document.getElementById('saveBtn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.saveCurrentNote());
        }

        // 删除笔记
        const deleteBtn = document.getElementById('deleteBtn');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => this.deleteCurrentNote());
        }

        // 搜索功能
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchNotes(e.target.value);
            });
        }

        // 编辑器标签页切换
        const tabBtns = document.querySelectorAll('.tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tab = e.target.dataset.tab;
                this.switchEditorTab(tab);
            });
        });

        // 笔记标题输入
        const titleInput = document.getElementById('noteTitleInput');
        if (titleInput) {
            titleInput.addEventListener('input', () => {
                this.updateNoteTitle();
            });
        }

        // 笔记内容编辑
        const noteEditor = document.getElementById('noteEditor');
        if (noteEditor) {
            noteEditor.addEventListener('input', () => {
                this.updateNoteContent();
            });
        }
    }

    refreshNotesView() {
        this.renderNotesList();
        this.updateNoteCount();
    }

    renderNotesList() {
        const notesList = document.getElementById('notesList');
        if (!notesList) return;

        if (this.notes.length === 0) {
            notesList.innerHTML = `
                <div class="empty-state" style="text-align: center; padding: 2rem; color: #8e8e93;">
                    <i class="fas fa-sticky-note" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.3;"></i>
                    <p>还没有笔记</p>
                    <p style="font-size: 0.9rem; opacity: 0.7;">点击"新建"开始写作</p>
                </div>
            `;
            return;
        }

        notesList.innerHTML = this.notes.map(note => `
            <div class="note-item" data-note-id="${note.id}">
                <div class="note-item-title">${this.truncateText(note.title || '无标题', 30)}</div>
                <div class="note-item-preview">${this.truncateText(note.content || '', 80)}</div>
                <div class="note-item-meta">
                    <span>${this.formatDate(note.updated_at)}</span>
                    <span>${this.countWords(note.content || '')} 字</span>
                </div>
            </div>
        `).join('');

        // 添加点击事件
        notesList.querySelectorAll('.note-item').forEach(item => {
            item.addEventListener('click', () => {
                const noteId = parseInt(item.dataset.noteId);
                this.selectNote(noteId);
            });
        });
    }

    createNewNote() {
        const newNote = {
            id: Date.now(),
            title: '新笔记',
            content: '',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };
        
        this.notes.unshift(newNote);
        this.selectNote(newNote.id);
        this.renderNotesList();
        this.updateNoteCount();
        
        // 聚焦标题输入框
        const titleInput = document.getElementById('noteTitleInput');
        if (titleInput) {
            titleInput.focus();
            titleInput.select();
        }
    }

    selectNote(noteId) {
        const note = this.notes.find(n => n.id === noteId);
        if (note) {
            this.currentNote = note;
            this.loadNoteToEditor(note);
            this.updateNoteSelection(noteId);
        }
    }

    loadNoteToEditor(note) {
        const titleInput = document.getElementById('noteTitleInput');
        const contentEditor = document.getElementById('noteEditor');
        
        if (titleInput) titleInput.value = note.title || '';
        if (contentEditor) contentEditor.value = note.content || '';
        
        this.updateMarkdownPreview();
    }

    updateNoteSelection(noteId) {
        document.querySelectorAll('.note-item').forEach(item => {
            item.classList.remove('active');
            if (parseInt(item.dataset.noteId) === noteId) {
                item.classList.add('active');
            }
        });
    }

    switchEditorTab(tab) {
        // 更新标签按钮状态
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.tab === tab) {
                btn.classList.add('active');
            }
        });

        // 切换内容显示
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        
        const targetContent = document.getElementById(`${tab}Tab`);
        if (targetContent) {
            targetContent.classList.add('active');
        }

        if (tab === 'preview') {
            this.updateMarkdownPreview();
        }
    }

    updateMarkdownPreview() {
        const editor = document.getElementById('noteEditor');
        const preview = document.getElementById('markdownPreview');
        
        if (editor && preview) {
            // 简单的Markdown渲染
            let content = editor.value;
            content = content.replace(/^# (.*$)/gim, '<h1>$1</h1>');
            content = content.replace(/^## (.*$)/gim, '<h2>$1</h2>');
            content = content.replace(/^### (.*$)/gim, '<h3>$1</h3>');
            content = content.replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>');
            content = content.replace(/\*(.*?)\*/gim, '<em>$1</em>');
            content = content.replace(/\n/gim, '<br>');
            
            preview.innerHTML = content || '<p style="color: #8e8e93;">预览内容将在这里显示...</p>';
        }
    }

    // 初始化任务管理模块
    initTaskManagementModule() {
        // 初始化项目分类切换
        const categoryItems = document.querySelectorAll('.category-item');
        categoryItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const category = item.dataset.category;
                if (category) {
                    this.switchProjectCategory(category);
                }
            });
        });

        // 初始化新建项目按钮
        const newProjectBtn = document.getElementById('newProjectBtn');
        if (newProjectBtn) {
            newProjectBtn.addEventListener('click', () => {
                this.createNewProject();
            });
        }

        // 初始化任务卡片拖拽功能（如果需要的话）
        this.initTaskDragAndDrop();

        // 初始化模态对话框事件
        this.initTaskModalEvents();
    }

    initTaskModalEvents() {
        // 初始化任务标签数组
        this.taskTags = [];

        // 关闭按钮事件
        const closeBtn = document.getElementById('closeTaskModal');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.closeNewTaskModal();
            });
        }

        // 取消按钮事件
        const cancelBtn = document.getElementById('cancelTaskBtn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                this.closeNewTaskModal();
            });
        }

        // 点击模态框外部关闭
        const modal = document.getElementById('newTaskModal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeNewTaskModal();
                }
            });
        }

        // 标签输入事件
        const tagInput = document.getElementById('taskTags');
        if (tagInput) {
            tagInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.addTaskTag(tagInput.value.trim());
                    tagInput.value = '';
                }
            });
        }

        // 表单提交事件
        const form = document.getElementById('newTaskForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleTaskFormSubmit();
            });
        }
    }

    refreshTaskManagementView() {
        // 刷新任务管理视图
        this.updateProjectStats();
        this.renderTaskBoard();
    }

    switchProjectCategory(category) {
        // 更新分类选中状态
        document.querySelectorAll('.category-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.category === category) {
                item.classList.add('active');
            }
        });

        // 这里可以根据分类加载不同的项目数据
        this.currentProjectCategory = category;
        this.refreshTaskManagementView();
    }

    createNewProject() {
        // 打开新建任务模态对话框
        this.openNewTaskModal();
    }

    openNewTaskModal() {
        const modal = document.getElementById('newTaskModal');
        if (modal) {
            modal.style.display = 'block';
            // 重置表单
            document.getElementById('newTaskForm').reset();
            // 清空标签容器
            document.getElementById('tagsContainer').innerHTML = '';
            this.taskTags = [];
        }
    }

    closeNewTaskModal() {
        const modal = document.getElementById('newTaskModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    updateProjectStats() {
        // 更新项目统计信息
        // 这里可以根据实际数据更新统计数字
    }

    renderTaskBoard() {
        // 渲染任务看板
        // 这里可以根据实际数据渲染任务卡片
    }

    initTaskDragAndDrop() {
        // 初始化任务卡片拖拽功能
        // 可以使用HTML5 Drag and Drop API或第三方库
    }

    addTaskTag(tagText) {
        if (tagText && !this.taskTags.includes(tagText)) {
            this.taskTags.push(tagText);
            this.renderTaskTags();
        }
    }

    removeTaskTag(tagText) {
        const index = this.taskTags.indexOf(tagText);
        if (index > -1) {
            this.taskTags.splice(index, 1);
            this.renderTaskTags();
        }
    }

    renderTaskTags() {
        const container = document.getElementById('tagsContainer');
        if (container) {
            container.innerHTML = '';
            this.taskTags.forEach(tag => {
                const tagElement = document.createElement('div');
                tagElement.className = 'tag';
                tagElement.innerHTML = `
                    <span>${tag}</span>
                    <span class="remove-tag" onclick="app.removeTaskTag('${tag}')">&times;</span>
                `;
                container.appendChild(tagElement);
            });
        }
    }

    handleTaskFormSubmit() {
        const formData = new FormData(document.getElementById('newTaskForm'));
        const taskData = {
            title: formData.get('taskTitle'),
            description: formData.get('taskDescription'),
            dueDate: formData.get('taskDueDate'),
            assignee: formData.get('taskAssignee'),
            priority: formData.get('taskPriority'),
            status: formData.get('taskStatus'),
            tags: this.taskTags
        };

        // 验证必填字段
        if (!taskData.title.trim()) {
            this.showNotification('请输入任务标题', 'error');
            return;
        }

        // 创建任务
        this.createTask(taskData);
        
        // 关闭模态框
        this.closeNewTaskModal();
        
        // 显示成功消息
        this.showNotification('任务创建成功！', 'success');
    }

    createTask(taskData) {
        // 这里可以将任务数据保存到本地存储或发送到服务器
        console.log('创建任务:', taskData);
        
        // 刷新任务看板
        this.refreshTaskManagementView();
    }

    // 鼠标跟随动画模块
    initCursorAnimation() {
        // 检查是否为移动设备
        if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) {
            return; // 移动设备不启用自定义光标
        }

        this.cursorDot = document.getElementById('cursorDot');
        this.cursorOutline = document.getElementById('cursorOutline');
        this.cursorTrail = document.getElementById('cursorTrail');
        
        if (!this.cursorDot || !this.cursorOutline || !this.cursorTrail) {
            return;
        }

        // 鼠标位置
        this.mouseX = 0;
        this.mouseY = 0;
        
        // 光标位置（带延迟）
        this.cursorX = 0;
        this.cursorY = 0;
        this.lastCursorX = 0;
        this.lastCursorY = 0;
        
        // 轨迹点数组
        this.trailDots = [];
        this.maxTrailDots = 20;
        
        // 性能优化变量
        this.lastTrailTime = 0;
        this.trailThrottle = 16; // 约60fps
        this.isAnimating = false;
        
        // 绑定事件
        this.bindCursorEvents();
        
        // 启动动画循环
        this.animateCursor();
        
        // 显示光标
        this.cursorDot.style.opacity = '1';
        this.cursorOutline.style.opacity = '1';
    }

    bindCursorEvents() {
        // 鼠标移动事件（带节流优化）
        document.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
            
            // 节流创建轨迹点
            const now = Date.now();
            if (now - this.lastTrailTime > this.trailThrottle) {
                this.createTrailDot(e.clientX, e.clientY);
                this.lastTrailTime = now;
            }
        });

        // 鼠标进入页面
        document.addEventListener('mouseenter', () => {
            this.cursorDot.style.opacity = '1';
            this.cursorOutline.style.opacity = '1';
        });

        // 鼠标离开页面
        document.addEventListener('mouseleave', () => {
            this.cursorDot.style.opacity = '0';
            this.cursorOutline.style.opacity = '0';
        });

        // 鼠标按下事件
        document.addEventListener('mousedown', (e) => {
            document.body.classList.add('cursor-click');
            this.createClickRipple(e.clientX, e.clientY);
            this.createParticleExplosion(e.clientX, e.clientY);
        });

        // 鼠标释放事件
        document.addEventListener('mouseup', () => {
            document.body.classList.remove('cursor-click');
        });

        // 悬停效果
        const hoverElements = 'a, button, .nav-item, .note-item, .btn, input, textarea, select';
        document.addEventListener('mouseover', (e) => {
            if (e.target.matches(hoverElements)) {
                document.body.classList.add('cursor-hover');
            }
        });

        document.addEventListener('mouseout', (e) => {
            if (e.target.matches(hoverElements)) {
                document.body.classList.remove('cursor-hover');
            }
        });
    }

    animateCursor() {
        if (this.isAnimating) return;
        this.isAnimating = true;
        
        // 使用缓动函数让光标跟随更平滑
        const ease = 0.15;
        
        this.cursorX += (this.mouseX - this.cursorX) * ease;
        this.cursorY += (this.mouseY - this.cursorY) * ease;
        
        // 只有当位置变化足够大时才更新DOM
        const threshold = 0.1;
        const deltaX = Math.abs(this.cursorX - this.lastCursorX);
        const deltaY = Math.abs(this.cursorY - this.lastCursorY);
        
        if (deltaX > threshold || deltaY > threshold) {
            // 使用transform代替left/top以获得更好的性能
            this.cursorDot.style.transform = `translate3d(${this.cursorX}px, ${this.cursorY}px, 0)`;
            this.cursorOutline.style.transform = `translate3d(${this.cursorX}px, ${this.cursorY}px, 0)`;
            
            this.lastCursorX = this.cursorX;
            this.lastCursorY = this.cursorY;
        }
        
        this.isAnimating = false;
        
        // 继续动画
        requestAnimationFrame(() => this.animateCursor());
    }

    createTrailDot(x, y) {
        // 限制轨迹点数量
        if (this.trailDots.length >= this.maxTrailDots) {
            const oldDot = this.trailDots.shift();
            if (oldDot && oldDot.parentNode) {
                oldDot.parentNode.removeChild(oldDot);
            }
        }

        // 创建新的轨迹点
        const trailDot = document.createElement('div');
        trailDot.className = 'trail-dot';
        trailDot.style.left = x + 'px';
        trailDot.style.top = y + 'px';
        
        this.cursorTrail.appendChild(trailDot);
        this.trailDots.push(trailDot);
        
        // 动画结束后移除元素
        setTimeout(() => {
            if (trailDot && trailDot.parentNode) {
                trailDot.parentNode.removeChild(trailDot);
                const index = this.trailDots.indexOf(trailDot);
                if (index > -1) {
                    this.trailDots.splice(index, 1);
                }
            }
        }, 800);
    }

    createClickRipple(x, y) {
        const ripple = document.createElement('div');
        ripple.className = 'click-ripple';
        ripple.style.left = (x - 30) + 'px'; // 居中
        ripple.style.top = (y - 30) + 'px';
        
        document.body.appendChild(ripple);
        
        // 动画结束后移除
        setTimeout(() => {
            if (ripple && ripple.parentNode) {
                ripple.parentNode.removeChild(ripple);
            }
        }, 600);
    }

    createParticleExplosion(x, y) {
        const particleCount = 8;
        const particles = [];
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'cursor-particle';
            
            // 随机方向和距离
            const angle = (i / particleCount) * Math.PI * 2;
            const distance = 20 + Math.random() * 20;
            const dx = Math.cos(angle) * distance;
            const dy = Math.sin(angle) * distance;
            
            particle.style.left = x + 'px';
            particle.style.top = y + 'px';
            particle.style.setProperty('--dx', dx + 'px');
            particle.style.setProperty('--dy', dy + 'px');
            
            document.body.appendChild(particle);
            particles.push(particle);
        }
        
        // 动画结束后移除所有粒子
        setTimeout(() => {
            particles.forEach(particle => {
                if (particle && particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            });
        }, 600);
    }

    // AI对话模块
    initChatModule() {
        const chatInput = document.getElementById('chatInput');
        const sendBtn = document.getElementById('chatSendBtn');
        const modelSelect = document.getElementById('modelSelect');
        const templateSelect = document.getElementById('templateSelect');

        if (sendBtn) {
            sendBtn.addEventListener('click', () => this.sendChatMessage());
        }

        if (chatInput) {
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendChatMessage();
                }
            });
        }

        if (modelSelect) {
            modelSelect.addEventListener('change', (e) => {
                this.showNotification(`已切换到 ${e.target.options[e.target.selectedIndex].text}`, 'success');
            });
        }

        if (templateSelect) {
            templateSelect.addEventListener('change', (e) => {
                this.showNotification(`已切换到 ${e.target.options[e.target.selectedIndex].text} 模式`, 'success');
            });
        }
    }

    refreshChatView() {
        this.loadChatHistory();
    }

    loadChatHistory() {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;

        // 添加欢迎消息
        chatMessages.innerHTML = `
            <div class="chat-message ai-message">
                <div class="message-avatar">
                    <i class="fas fa-robot"></i>
                </div>
                <div class="message-content">
                    <div class="message-text">你好！我是你的AI助手，有什么可以帮助你的吗？</div>
                    <div class="message-time">${this.formatTime(new Date())}</div>
                </div>
            </div>
        `;
    }

    sendChatMessage() {
        const chatInput = document.getElementById('chatInput');
        const chatMessages = document.getElementById('chatMessages');
        
        if (!chatInput || !chatMessages) return;
        
        const message = chatInput.value.trim();
        if (!message) return;

        // 添加用户消息
        this.addChatMessage(message, 'user');
        chatInput.value = '';

        // 模拟AI回复
        setTimeout(() => {
            const aiResponse = this.generateAIResponse(message);
            this.addChatMessage(aiResponse, 'ai');
        }, 1000);
    }

    addChatMessage(message, type) {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;

        const messageElement = document.createElement('div');
        messageElement.className = `chat-message ${type}-message`;
        messageElement.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-${type === 'user' ? 'user' : 'robot'}"></i>
            </div>
            <div class="message-content">
                <div class="message-text">${message}</div>
                <div class="message-time">${this.formatTime(new Date())}</div>
            </div>
        `;

        chatMessages.appendChild(messageElement);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    generateAIResponse(message) {
        const responses = [
            '这是一个很好的问题，让我来帮你分析一下。',
            '根据你的描述，我建议你可以尝试以下方法。',
            '我理解你的需求，这里有一些建议供你参考。',
            '这个问题很有意思，让我们一起探讨一下。',
            '基于我的理解，我认为可以从这几个角度来考虑。'
        ];
        return responses[Math.floor(Math.random() * responses.length)];
    }

    // 番茄钟模块
    initPomodoroModule() {
        const startBtn = document.getElementById('pomodoroStart');
        const pauseBtn = document.getElementById('pomodoroPause');
        const resetBtn = document.getElementById('pomodoroReset');

        if (startBtn) {
            startBtn.addEventListener('click', () => this.startPomodoro());
        }
        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => this.pausePomodoro());
        }
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetPomodoro());
        }

        // 初始化调色盘
        this.initColorPalette();

        this.pomodoroState = {
            isRunning: false,
            isPaused: false,
            timeLeft: 25 * 60, // 25分钟
            mode: 'work', // work, shortBreak, longBreak
            completedSessions: 0,
            currentTheme: 'sunset' // 默认主题
        };

        this.updatePomodoroDisplay();
        this.loadPomodoroTheme();
    }

    refreshPomodoroView() {
        this.updatePomodoroDisplay();
        this.updatePomodoroStats();
    }

    startPomodoro() {
        if (!this.pomodoroState.isRunning) {
            this.pomodoroState.isRunning = true;
            this.pomodoroState.isPaused = false;
            
            this.pomodoroTimer = setInterval(() => {
                this.pomodoroState.timeLeft--;
                this.updatePomodoroDisplay();
                
                if (this.pomodoroState.timeLeft <= 0) {
                    this.completePomodoro();
                }
            }, 1000);
            
            this.updatePomodoroButtons();
            this.showNotification('番茄钟已开始', 'success');
        }
    }

    pausePomodoro() {
        if (this.pomodoroState.isRunning) {
            this.pomodoroState.isRunning = false;
            this.pomodoroState.isPaused = true;
            
            if (this.pomodoroTimer) {
                clearInterval(this.pomodoroTimer);
                this.pomodoroTimer = null;
            }
            
            this.updatePomodoroButtons();
            this.showNotification('番茄钟已暂停', 'warning');
        }
    }

    resetPomodoro() {
        this.pomodoroState.isRunning = false;
        this.pomodoroState.isPaused = false;
        this.pomodoroState.timeLeft = 25 * 60;
        
        if (this.pomodoroTimer) {
            clearInterval(this.pomodoroTimer);
            this.pomodoroTimer = null;
        }
        
        this.updatePomodoroDisplay();
        this.updatePomodoroButtons();
        this.showNotification('番茄钟已重置', 'success');
    }

    completePomodoro() {
        this.pomodoroState.isRunning = false;
        this.pomodoroState.completedSessions++;
        
        if (this.pomodoroTimer) {
            clearInterval(this.pomodoroTimer);
            this.pomodoroTimer = null;
        }
        
        // 切换模式
        if (this.pomodoroState.mode === 'work') {
            this.pomodoroState.mode = this.pomodoroState.completedSessions % 4 === 0 ? 'longBreak' : 'shortBreak';
            this.pomodoroState.timeLeft = this.pomodoroState.mode === 'longBreak' ? 15 * 60 : 5 * 60;
        } else {
            this.pomodoroState.mode = 'work';
            this.pomodoroState.timeLeft = 25 * 60;
        }
        
        this.updatePomodoroDisplay();
        this.updatePomodoroButtons();
        this.updatePomodoroStats();
        
        this.showNotification('番茄钟完成！', 'success');
    }

    updatePomodoroDisplay() {
        const timeDisplay = document.getElementById('timerTime');
        const modeDisplay = document.getElementById('timerMode');
        
        if (timeDisplay) {
            const minutes = Math.floor(this.pomodoroState.timeLeft / 60);
            const seconds = this.pomodoroState.timeLeft % 60;
            timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
        
        if (modeDisplay) {
            const modeText = {
                work: '专注工作',
                shortBreak: '短休息',
                longBreak: '长休息'
            };
            modeDisplay.textContent = modeText[this.pomodoroState.mode];
        }
        
        // 更新进度圆环
        this.updateTimerProgress();
    }

    updateTimerProgress() {
        const progressCircle = document.querySelector('.timer-fill');
        if (!progressCircle) return;
        
        const totalTime = {
            work: 25 * 60,
            shortBreak: 5 * 60,
            longBreak: 15 * 60
        };
        
        const total = totalTime[this.pomodoroState.mode];
        const progress = (total - this.pomodoroState.timeLeft) / total;
        const circumference = 2 * Math.PI * 90; // 半径90
        const offset = circumference * (1 - progress);
        
        progressCircle.style.strokeDashoffset = offset;
    }

    updatePomodoroButtons() {
        const startBtn = document.getElementById('pomodoroStart');
        const pauseBtn = document.getElementById('pomodoroPause');
        const resetBtn = document.getElementById('pomodoroReset');
        
        if (startBtn) {
            startBtn.disabled = this.pomodoroState.isRunning;
            startBtn.textContent = this.pomodoroState.isPaused ? '继续' : '开始';
        }
        
        if (pauseBtn) {
            pauseBtn.disabled = !this.pomodoroState.isRunning;
        }
        
        if (resetBtn) {
            resetBtn.disabled = this.pomodoroState.isRunning;
        }
    }

    updatePomodoroStats() {
        const todayCount = document.getElementById('todayCount');
        const totalCount = document.getElementById('totalCount');
        
        if (todayCount) {
            todayCount.textContent = this.pomodoroState.completedSessions;
        }
        
        if (totalCount) {
            const total = localStorage.getItem('totalPomodoroSessions') || 0;
            totalCount.textContent = parseInt(total) + this.pomodoroState.completedSessions;
        }
    }

    // 初始化调色盘
    initColorPalette() {
        const colorOptions = document.querySelectorAll('.color-option');
        colorOptions.forEach(option => {
            option.addEventListener('click', (e) => {
                const theme = e.target.dataset.theme;
                this.changePomodoroTheme(theme);
            });
        });
    }

    // 切换番茄钟主题
    changePomodoroTheme(theme) {
        const pomodoroContainer = document.querySelector('.pomodoro-container');
        const colorOptions = document.querySelectorAll('.color-option');
        
        if (!pomodoroContainer) return;
        
        // 移除所有主题类
        pomodoroContainer.classList.remove('bg-sunset', 'bg-ocean', 'bg-forest', 'bg-cherry', 'bg-lavender', 'bg-golden', 'bg-midnight', 'bg-aurora');
        
        // 添加新主题类
        pomodoroContainer.classList.add(`bg-${theme}`);
        
        // 更新调色盘选中状态
        colorOptions.forEach(option => {
            option.classList.remove('active');
            if (option.dataset.theme === theme) {
                option.classList.add('active');
            }
        });
        
        // 保存主题设置
        this.pomodoroState.currentTheme = theme;
        localStorage.setItem('pomodoroTheme', theme);
        
        // 获取主题名称
        const themeNames = {
            sunset: '日落紫',
            ocean: '海洋蓝',
            forest: '森林绿',
            cherry: '樱花粉',
            lavender: '薰衣草',
            golden: '金色黄昏',
            midnight: '午夜蓝',
            aurora: '极光粉'
        };
        
        this.showNotification(`已切换到${themeNames[theme]}主题`, 'success');
    }

    // 加载番茄钟主题
    loadPomodoroTheme() {
        const savedTheme = localStorage.getItem('pomodoroTheme') || 'sunset';
        this.changePomodoroTheme(savedTheme);
    }

    // 待办清单模块
    initTodoModule() {
        // 分类切换
        const categoryBtns = document.querySelectorAll('.todo-category-btn');
        categoryBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const category = e.target.dataset.category;
                this.switchTodoCategory(category);
            });
        });

        // 添加任务
        const addBtn = document.getElementById('addTodoBtn');
        const todoInput = document.getElementById('newTodoInput');
        
        if (addBtn) {
            addBtn.addEventListener('click', () => this.addTodoItem());
        }
        
        if (todoInput) {
            todoInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.addTodoItem();
                }
            });
        }

        // 初始化待办事项
        this.initTodoItems();
    }

    refreshTodoView() {
        this.renderTodoLists();
    }

    switchTodoCategory(category) {
        this.currentTodoCategory = category;
        
        // 更新按钮状态
        document.querySelectorAll('.todo-category-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.category === category) {
                btn.classList.add('active');
            }
        });
        
        // 切换列表显示
        document.querySelectorAll('.todo-list').forEach(list => {
            list.classList.remove('active');
            if (list.dataset.category === category) {
                list.classList.add('active');
            }
        });
    }

    addTodoItem() {
        const todoInput = document.getElementById('newTodoInput');
        if (!todoInput) return;
        
        const text = todoInput.value.trim();
        if (!text) return;
        
        const todoItem = {
            id: Date.now(),
            text: text,
            completed: false,
            category: this.currentTodoCategory
        };
        
        if (!this.todoLists[this.currentTodoCategory]) {
            this.todoLists[this.currentTodoCategory] = [];
        }
        
        this.todoLists[this.currentTodoCategory].push(todoItem);
        todoInput.value = '';
        
        this.renderTodoLists();
        this.showNotification('任务已添加', 'success');
    }

    initTodoItems() {
        // 为现有的待办事项添加事件监听
        document.querySelectorAll('.todo-item').forEach(item => {
            const checkbox = item.querySelector('input[type="checkbox"]');
            const deleteBtn = item.querySelector('.todo-delete');
            
            if (checkbox) {
                checkbox.addEventListener('change', (e) => {
                    item.classList.toggle('completed', e.target.checked);
                });
            }
            
            if (deleteBtn) {
                deleteBtn.addEventListener('click', () => {
                    item.remove();
                    this.showNotification('任务已删除', 'success');
                });
            }
        });
    }

    renderTodoLists() {
        // 这里可以根据需要动态渲染待办列表
        // 当前使用静态HTML，实际项目中可以改为动态生成
    }

    // 设置模块
    initSettingsModule() {
        const themeSelect = document.querySelector('.setting-select');
        if (themeSelect) {
            themeSelect.addEventListener('change', (e) => {
                this.changeTheme(e.target.value);
            });
        }
    }

    refreshSettingsView() {
        this.updateAIStatus();
    }

    changeTheme(theme) {
        // 主题切换逻辑
        document.body.className = `theme-${theme}`;
        localStorage.setItem('theme', theme);
        this.showNotification(`已切换到${theme === 'light' ? '浅色' : theme === 'dark' ? '深色' : '自动'}主题`, 'success');
    }

    updateAIStatus() {
        const aiStatus = document.getElementById('aiStatus');
        if (aiStatus) {
            aiStatus.innerHTML = `
                <i class="fas fa-circle text-warning"></i> 
                演示模式（AI功能需要后端服务）
            `;
        }
    }

    // 数据加载
    async loadInitialData() {
        try {
            // 加载笔记数据
            const savedNotes = localStorage.getItem('notes');
            if (savedNotes) {
                this.notes = JSON.parse(savedNotes);
            } else {
                // 创建示例笔记
                this.notes = [
                    {
                        id: 1,
                        title: '欢迎使用AI记事本',
                        content: '这是一个功能强大的AI记事本应用，支持Markdown编辑、AI对话、番茄钟和待办清单等功能。',
                        created_at: new Date().toISOString(),
                        updated_at: new Date().toISOString()
                    }
                ];
            }
            
            // 加载其他数据...
        } catch (error) {
            console.error('加载数据失败:', error);
        }
    }

    // 通知系统
    showNotification(message, type = 'success') {
        const notification = document.getElementById('notification');
        const notificationText = notification.querySelector('.notification-text');
        const closeBtn = notification.querySelector('.notification-close');
        
        if (!notification || !notificationText) return;
        
        // 设置消息和样式
        notificationText.textContent = message;
        notification.className = `notification ${type}`;
        notification.style.display = 'flex';
        
        // 关闭按钮事件
        closeBtn.onclick = () => {
            notification.style.display = 'none';
        };
        
        // 自动关闭
        setTimeout(() => {
            notification.style.display = 'none';
        }, 3000);
    }

    // 工具方法
    truncateText(text, maxLength) {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) return '刚刚';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
        
        return date.toLocaleDateString('zh-CN');
    }

    formatTime(date) {
        return date.toLocaleTimeString('zh-CN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    countWords(text) {
        return text.replace(/\s+/g, '').length;
    }

    updateNoteCount() {
        const noteCount = document.querySelector('.note-count');
        if (noteCount) {
            noteCount.textContent = `${this.notes.length} 篇笔记`;
        }
    }

    updateNoteTitle() {
        if (this.currentNote) {
            const titleInput = document.getElementById('noteTitleInput');
            if (titleInput) {
                this.currentNote.title = titleInput.value;
                this.currentNote.updated_at = new Date().toISOString();
                this.renderNotesList();
            }
        }
    }

    updateNoteContent() {
        if (this.currentNote) {
            const contentEditor = document.getElementById('noteEditor');
            if (contentEditor) {
                this.currentNote.content = contentEditor.value;
                this.currentNote.updated_at = new Date().toISOString();
                this.updateMarkdownPreview();
            }
        }
    }

    saveCurrentNote() {
        if (this.currentNote) {
            // 保存到localStorage
            localStorage.setItem('notes', JSON.stringify(this.notes));
            this.showNotification('笔记已保存', 'success');
        }
    }

    deleteCurrentNote() {
        if (this.currentNote) {
            const index = this.notes.findIndex(n => n.id === this.currentNote.id);
            if (index > -1) {
                this.notes.splice(index, 1);
                this.currentNote = null;
                
                // 清空编辑器
                const titleInput = document.getElementById('noteTitleInput');
                const contentEditor = document.getElementById('noteEditor');
                if (titleInput) titleInput.value = '';
                if (contentEditor) contentEditor.value = '';
                
                this.renderNotesList();
                this.updateNoteCount();
                localStorage.setItem('notes', JSON.stringify(this.notes));
                this.showNotification('笔记已删除', 'success');
            }
        }
    }

    searchNotes(query) {
        if (!query.trim()) {
            this.renderNotesList();
            return;
        }
        
        const filteredNotes = this.notes.filter(note => 
            note.title.toLowerCase().includes(query.toLowerCase()) ||
            note.content.toLowerCase().includes(query.toLowerCase())
        );
        
        const notesList = document.getElementById('notesList');
        if (!notesList) return;
        
        if (filteredNotes.length === 0) {
            notesList.innerHTML = `
                <div class="empty-state" style="text-align: center; padding: 2rem; color: #8e8e93;">
                    <i class="fas fa-search" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.3;"></i>
                    <p>未找到相关笔记</p>
                </div>
            `;
            return;
        }
        
        notesList.innerHTML = filteredNotes.map(note => `
            <div class="note-item" data-note-id="${note.id}">
                <div class="note-item-title">${this.truncateText(note.title || '无标题', 30)}</div>
                <div class="note-item-preview">${this.truncateText(note.content || '', 80)}</div>
                <div class="note-item-meta">
                    <span>${this.formatDate(note.updated_at)}</span>
                    <span>${this.countWords(note.content || '')} 字</span>
                </div>
            </div>
        `).join('');
        
        // 重新添加点击事件
        notesList.querySelectorAll('.note-item').forEach(item => {
            item.addEventListener('click', () => {
                const noteId = parseInt(item.dataset.noteId);
                this.selectNote(noteId);
            });
        });
    }
}

// 应用初始化
document.addEventListener('DOMContentLoaded', () => {
    window.app = new AppleNotepadApp();
});

// 错误处理
window.addEventListener('error', (event) => {
    console.error('应用错误:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('未处理的Promise拒绝:', event.reason);
});
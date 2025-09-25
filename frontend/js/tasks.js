// 任务管理相关功能
class TaskManager {
    constructor() {
        this.currentProject = 'ai-notepad';
        this.currentView = 'kanban';
        this.tasks = [];
        this.projects = [];
        this.init();
    }

    init() {
        this.loadMockData();
        this.bindEvents();
        this.renderProjectOverview();
        this.renderKanbanView();
        this.updateStats();
    }

    loadMockData() {
        // 加载模拟项目数据
        this.projects = [
            {
                id: 'ai-notepad',
                name: 'AI记事本优化',
                description: '优化AI记事本的用户体验和功能',
                color: '#007bff',
                tags: ['前端', 'AI', 'Vue']
            }
        ];

        // 加载模拟任务数据
        this.tasks = [
            {
                id: 'task-1',
                title: '添加项目统计功能',
                description: '显示项目进度和任务统计信息',
                status: 'todo',
                priority: 'medium',
                projectId: 'ai-notepad',
                assignee: '前端开发',
                dueDate: '2024-01-30',
                createdAt: new Date('2024-01-15')
            },
            {
                id: 'task-2',
                title: '实现看板拖拽功能',
                description: '使用Vue Draggable实现任务卡片拖拽',
                status: 'in_progress',
                priority: 'high',
                projectId: 'ai-notepad',
                assignee: '前端开发',
                dueDate: '2024-01-25',
                createdAt: new Date('2024-01-10')
            },
            {
                id: 'task-3',
                title: '优化界面样式',
                description: '改进任务管理界面的视觉效果和用户体验',
                status: 'review',
                priority: 'low',
                projectId: 'ai-notepad',
                assignee: 'UI设计师',
                dueDate: '2024-02-01',
                createdAt: new Date('2024-01-12')
            }
        ];
    }

    bindEvents() {
        // 视图切换
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchView(e.target.closest('.view-btn').dataset.view);
            });
        });

        // 新建项目
        const newProjectBtn = document.getElementById('newProjectBtn');
        if (newProjectBtn) {
            newProjectBtn.addEventListener('click', () => {
                this.showProjectForm();
            });
        }

        // 新建任务
        const newTaskBtn = document.getElementById('newTaskBtn');
        if (newTaskBtn) {
            newTaskBtn.addEventListener('click', () => {
                this.showTaskForm();
            });
        }

        // 添加任务按钮
        document.querySelectorAll('.add-task-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const status = e.target.closest('.add-task-btn').dataset.status;
                this.showTaskForm(status);
            });
        });

        // 关闭侧边栏
        const closeSidebar = document.getElementById('closeSidebar');
        if (closeSidebar) {
            closeSidebar.addEventListener('click', () => {
                this.closeSidebar();
            });
        }

        // 项目筛选
        const projectFilter = document.getElementById('projectFilter');
        if (projectFilter) {
            projectFilter.addEventListener('change', (e) => {
                this.currentProject = e.target.value;
                this.renderCurrentView();
            });
        }
    }

    switchView(view) {
        this.currentView = view;
        
        // 更新视图按钮状态
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-view="${view}"]`).classList.add('active');

        // 渲染对应视图
        this.renderCurrentView();
    }

    renderCurrentView() {
        switch (this.currentView) {
            case 'list':
                this.renderListView();
                break;
            case 'kanban':
                this.renderKanbanView();
                break;
            case 'calendar':
                this.renderCalendarView();
                break;
        }
    }

    renderProjectOverview() {
        const project = this.projects.find(p => p.id === this.currentProject);
        if (!project) return;

        // 更新项目信息
        const projectDetails = document.querySelector('.project-details h3');
        if (projectDetails) {
            projectDetails.textContent = project.name;
        }

        const projectDescription = document.querySelector('.project-details p');
        if (projectDescription) {
            projectDescription.textContent = project.description;
        }

        // 更新项目标签
        const tagsContainer = document.querySelector('.project-tags');
        if (tagsContainer && project.tags) {
            tagsContainer.innerHTML = project.tags.map(tag => 
                `<span class="tag">${tag}</span>`
            ).join('');
        }
    }

    renderKanbanView() {
        const todoTasks = document.getElementById('todoTasks');
        const inProgressTasks = document.getElementById('inProgressTasks');
        const reviewTasks = document.getElementById('reviewTasks');

        if (!todoTasks || !inProgressTasks || !reviewTasks) return;

        // 清空现有内容
        todoTasks.innerHTML = '';
        inProgressTasks.innerHTML = '';
        reviewTasks.innerHTML = '';

        // 按状态分组任务
        const tasksByStatus = {
            todo: this.tasks.filter(task => task.status === 'todo'),
            in_progress: this.tasks.filter(task => task.status === 'in_progress'),
            review: this.tasks.filter(task => task.status === 'review')
        };

        // 渲染各列任务
        this.renderTaskColumn(todoTasks, tasksByStatus.todo);
        this.renderTaskColumn(inProgressTasks, tasksByStatus.in_progress);
        this.renderTaskColumn(reviewTasks, tasksByStatus.review);

        // 更新任务计数
        this.updateTaskCounts(tasksByStatus);

        // 设置拖拽功能
        this.setupDragAndDrop();
    }

    renderTaskColumn(container, tasks) {
        tasks.forEach(task => {
            const taskCard = this.createTaskCard(task);
            container.appendChild(taskCard);
        });
    }

    createTaskCard(task) {
        const card = document.createElement('div');
        card.className = 'task-card';
        card.draggable = true;
        card.dataset.taskId = task.id;

        const priorityClass = task.priority || 'low';
        const dueDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString('zh-CN') : '';

        card.innerHTML = `
            <div class="task-title">${task.title}</div>
            <div class="task-description">${task.description}</div>
            <div class="task-meta">
                <span class="task-priority ${priorityClass}">${this.getPriorityText(task.priority)}</span>
                <span class="task-due-date">${dueDate}</span>
            </div>
        `;

        // 添加点击事件
        card.addEventListener('click', () => {
            this.showTaskDetails(task);
        });

        return card;
    }

    getPriorityText(priority) {
        const priorityMap = {
            high: '高',
            medium: '中',
            low: '低'
        };
        return priorityMap[priority] || '低';
    }

    updateTaskCounts(tasksByStatus) {
        const todoCount = document.getElementById('todoCount');
        const inProgressCount = document.getElementById('inProgressCount');
        const reviewCount = document.getElementById('reviewCount');

        if (todoCount) todoCount.textContent = `(${tasksByStatus.todo.length})`;
        if (inProgressCount) inProgressCount.textContent = `(${tasksByStatus.in_progress.length})`;
        if (reviewCount) reviewCount.textContent = `(${tasksByStatus.review.length})`;
    }

    updateStats() {
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(task => task.status === 'completed').length;
        const inProgressTasks = this.tasks.filter(task => task.status === 'in_progress').length;
        const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        // 更新统计数字
        const totalTasksCount = document.getElementById('totalTasksCount');
        const completedTasksCount = document.getElementById('completedTasksCount');
        const inProgressTasksCount = document.getElementById('inProgressTasksCount');
        const completionRateElement = document.getElementById('completionRate');
        const progressBar = document.getElementById('projectProgressBar');

        if (totalTasksCount) totalTasksCount.textContent = totalTasks;
        if (completedTasksCount) completedTasksCount.textContent = completedTasks;
        if (inProgressTasksCount) inProgressTasksCount.textContent = inProgressTasks;
        if (completionRateElement) completionRateElement.textContent = `${completionRate}%`;
        if (progressBar) progressBar.style.width = `${completionRate}%`;
    }

    setupDragAndDrop() {
        const taskCards = document.querySelectorAll('.task-card');
        const columns = document.querySelectorAll('.column-content');

        taskCards.forEach(card => {
            card.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', card.dataset.taskId);
                card.classList.add('dragging');
            });

            card.addEventListener('dragend', () => {
                card.classList.remove('dragging');
            });
        });

        columns.forEach(column => {
            column.addEventListener('dragover', (e) => {
                e.preventDefault();
                column.closest('.board-column').classList.add('drag-over');
            });

            column.addEventListener('dragleave', (e) => {
                if (!column.contains(e.relatedTarget)) {
                    column.closest('.board-column').classList.remove('drag-over');
                }
            });

            column.addEventListener('drop', (e) => {
                e.preventDefault();
                const taskId = e.dataTransfer.getData('text/plain');
                const newStatus = column.closest('.board-column').dataset.status;
                
                this.updateTaskStatus(taskId, newStatus);
                column.closest('.board-column').classList.remove('drag-over');
            });
        });
    }

    updateTaskStatus(taskId, newStatus) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.status = newStatus;
            this.renderKanbanView();
            this.updateStats();
            this.showNotification(`任务"${task.title}"已移动到${this.getStatusText(newStatus)}`);
        }
    }

    getStatusText(status) {
        const statusMap = {
            todo: '待办',
            in_progress: '进行中',
            review: '待审核',
            completed: '已完成'
        };
        return statusMap[status] || status;
    }

    showTaskDetails(task) {
        const sidebar = document.getElementById('taskSidebar');
        const sidebarContent = document.getElementById('taskDetails');
        
        if (!sidebar || !sidebarContent) return;

        // 生成任务详情HTML
        sidebarContent.innerHTML = `
            <div class="task-detail-header">
                <h4>${task.title}</h4>
                <span class="task-priority ${task.priority}">${this.getPriorityText(task.priority)}</span>
            </div>
            <div class="task-detail-section">
                <h5>描述</h5>
                <p>${task.description}</p>
            </div>
            <div class="task-detail-section">
                <h5>状态</h5>
                <p>${this.getStatusText(task.status)}</p>
            </div>
            <div class="task-detail-section">
                <h5>负责人</h5>
                <p>${task.assignee || '未分配'}</p>
            </div>
            <div class="task-detail-section">
                <h5>截止日期</h5>
                <p>${task.dueDate ? new Date(task.dueDate).toLocaleDateString('zh-CN') : '未设置'}</p>
            </div>
            <div class="task-detail-actions">
                <button class="btn btn-primary" onclick="taskManager.editTask('${task.id}')">
                    <i class="fas fa-edit"></i> 编辑任务
                </button>
                <button class="btn btn-danger" onclick="taskManager.deleteTask('${task.id}')">
                    <i class="fas fa-trash"></i> 删除任务
                </button>
            </div>
        `;

        // 显示侧边栏
        sidebar.classList.add('open');
    }

    closeSidebar() {
        const sidebar = document.getElementById('taskSidebar');
        if (sidebar) {
            sidebar.classList.remove('open');
        }
    }

    showTaskForm(defaultStatus = 'todo') {
        // 这里可以实现任务表单的显示逻辑
        const title = prompt('请输入任务标题:');
        if (title) {
            const description = prompt('请输入任务描述:') || '';
            this.createTask({
                title,
                description,
                status: defaultStatus,
                priority: 'medium',
                projectId: this.currentProject
            });
        }
    }

    showProjectForm() {
        // 这里可以实现项目表单的显示逻辑
        const name = prompt('请输入项目名称:');
        if (name) {
            const description = prompt('请输入项目描述:') || '';
            this.createProject({
                name,
                description,
                color: '#007bff'
            });
        }
    }

    createTask(taskData) {
        const newTask = {
            id: 'task-' + Date.now(),
            ...taskData,
            createdAt: new Date()
        };
        
        this.tasks.push(newTask);
        this.renderCurrentView();
        this.updateStats();
        this.showNotification(`任务"${newTask.title}"创建成功`);
    }

    createProject(projectData) {
        const newProject = {
            id: 'project-' + Date.now(),
            ...projectData,
            createdAt: new Date()
        };
        
        this.projects.push(newProject);
        this.showNotification(`项目"${newProject.name}"创建成功`);
    }

    editTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            const newTitle = prompt('请输入新的任务标题:', task.title);
            if (newTitle && newTitle !== task.title) {
                task.title = newTitle;
                const newDescription = prompt('请输入新的任务描述:', task.description);
                if (newDescription !== null) {
                    task.description = newDescription;
                }
                this.renderCurrentView();
                this.showNotification(`任务"${task.title}"更新成功`);
            }
        }
    }

    deleteTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task && confirm(`确定要删除任务"${task.title}"吗？`)) {
            this.tasks = this.tasks.filter(t => t.id !== taskId);
            this.renderCurrentView();
            this.updateStats();
            this.closeSidebar();
            this.showNotification(`任务"${task.title}"已删除`);
        }
    }

    renderListView() {
        // 列表视图的实现（如果需要的话）
        console.log('列表视图暂未实现');
    }

    renderCalendarView() {
        // 日历视图的实现（如果需要的话）
        console.log('日历视图暂未实现');
    }

    showNotification(message) {
        const notification = document.getElementById('notification');
        if (notification) {
            const textElement = notification.querySelector('.notification-text');
            if (textElement) {
                textElement.textContent = message;
            }
            notification.style.display = 'block';
            
            // 3秒后自动隐藏
            setTimeout(() => {
                notification.style.display = 'none';
            }, 3000);
        }
    }
}

// 初始化任务管理器
let taskManager;

// 等待DOM加载完成后初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        taskManager = new TaskManager();
    });
} else {
    taskManager = new TaskManager();
}
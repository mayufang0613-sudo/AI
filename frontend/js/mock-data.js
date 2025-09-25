// 模拟任务管理数据
class MockTaskData {
    constructor() {
        this.projects = [
            {
                id: '1',
                name: '个人项目',
                description: '个人日常任务管理',
                color: '#007AFF',
                created_at: '2024-01-01T00:00:00Z'
            },
            {
                id: '2', 
                name: '工作项目',
                description: '工作相关任务',
                color: '#34C759',
                created_at: '2024-01-02T00:00:00Z'
            }
        ];
        
        this.tasks = [
            {
                id: '1',
                project_id: '1',
                title: '完成任务管理功能',
                description: '实现任务的增删改查功能',
                status: 'todo',
                priority: 'high',
                due_date: '2024-12-31',
                created_at: '2024-01-01T10:00:00Z',
                updated_at: '2024-01-01T10:00:00Z'
            },
            {
                id: '2',
                project_id: '1',
                title: '优化界面设计',
                description: '改进用户界面的视觉效果',
                status: 'in_progress',
                priority: 'medium',
                due_date: '2024-12-25',
                created_at: '2024-01-02T09:00:00Z',
                updated_at: '2024-01-02T09:00:00Z'
            },
            {
                id: '3',
                project_id: '2',
                title: '准备项目报告',
                description: '整理本月工作总结',
                status: 'completed',
                priority: 'high',
                due_date: '2024-12-20',
                created_at: '2024-01-03T14:00:00Z',
                updated_at: '2024-01-03T14:00:00Z'
            },
            {
                id: '4',
                project_id: '2',
                title: '团队会议',
                description: '参加每周团队同步会议',
                status: 'todo',
                priority: 'low',
                due_date: '2024-12-24',
                created_at: '2024-01-04T11:00:00Z',
                updated_at: '2024-01-04T11:00:00Z'
            }
        ];
    }
    
    // 模拟API调用
    async getProjects() {
        return new Promise(resolve => {
            setTimeout(() => resolve(this.projects), 100);
        });
    }
    
    async getTasks(projectId = null) {
        return new Promise(resolve => {
            setTimeout(() => {
                const tasks = projectId ? 
                    this.tasks.filter(task => task.project_id === projectId) : 
                    this.tasks;
                resolve(tasks);
            }, 100);
        });
    }
    
    async createProject(projectData) {
        return new Promise(resolve => {
            setTimeout(() => {
                const newProject = {
                    id: Date.now().toString(),
                    ...projectData,
                    created_at: new Date().toISOString()
                };
                this.projects.push(newProject);
                resolve(newProject);
            }, 100);
        });
    }
    
    async createTask(taskData) {
        return new Promise(resolve => {
            setTimeout(() => {
                const newTask = {
                    id: Date.now().toString(),
                    ...taskData,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                };
                this.tasks.push(newTask);
                resolve(newTask);
            }, 100);
        });
    }
    
    async updateTask(taskId, updates) {
        return new Promise(resolve => {
            setTimeout(() => {
                const taskIndex = this.tasks.findIndex(task => task.id === taskId);
                if (taskIndex !== -1) {
                    this.tasks[taskIndex] = {
                        ...this.tasks[taskIndex],
                        ...updates,
                        updated_at: new Date().toISOString()
                    };
                    resolve(this.tasks[taskIndex]);
                } else {
                    resolve(null);
                }
            }, 100);
        });
    }
    
    async deleteTask(taskId) {
        return new Promise(resolve => {
            setTimeout(() => {
                const taskIndex = this.tasks.findIndex(task => task.id === taskId);
                if (taskIndex !== -1) {
                    this.tasks.splice(taskIndex, 1);
                    resolve(true);
                } else {
                    resolve(false);
                }
            }, 100);
        });
    }
    
    async updateProject(projectId, updates) {
        return new Promise(resolve => {
            setTimeout(() => {
                const projectIndex = this.projects.findIndex(project => project.id === projectId);
                if (projectIndex !== -1) {
                    this.projects[projectIndex] = {
                        ...this.projects[projectIndex],
                        ...updates
                    };
                    resolve(this.projects[projectIndex]);
                } else {
                    resolve(null);
                }
            }, 100);
        });
    }
    
    async deleteProject(projectId) {
        return new Promise(resolve => {
            setTimeout(() => {
                const projectIndex = this.projects.findIndex(project => project.id === projectId);
                if (projectIndex !== -1) {
                    // 删除项目时也删除相关任务
                    this.tasks = this.tasks.filter(task => task.project_id !== projectId);
                    this.projects.splice(projectIndex, 1);
                    resolve(true);
                } else {
                    resolve(false);
                }
            }, 100);
        });
    }
}

// 全局实例
window.mockTaskData = new MockTaskData();
// API通信模块
class API {
    constructor() {
        this.baseURL = 'http://localhost:5000/api';
    }

    // 通用请求方法
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('API请求失败:', error);
            throw error;
        }
    }

    // GET请求
    async get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    }

    // POST请求
    async post(endpoint, data) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    // PUT请求
    async put(endpoint, data) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    // DELETE请求
    async delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }

    // 笔记相关API
    async getNotes() {
        return this.get('/notes');
    }

    async createNote(noteData) {
        return this.post('/notes', noteData);
    }

    async updateNote(noteId, noteData) {
        return this.put(`/notes/${noteId}`, noteData);
    }

    async deleteNote(noteId) {
        return this.delete(`/notes/${noteId}`);
    }

    // AI功能API
    async polishText(text) {
        return this.post('/polish', { text });
    }

    async rewriteText(text, style = 'formal') {
        return this.post('/rewrite', { text, style });
    }

    async searchNotes(query) {
        return this.post('/search', { query });
    }

    // 标签API
    async getAllTags() {
        return this.get('/tags');
    }
}

// 创建全局API实例
const api = new API();

// 通知系统
class NotificationSystem {
    constructor() {
        this.container = null;
        this.textElement = null;
        this.closeButton = null;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        
        this.container = document.getElementById('notification');
        if (!this.container) return;
        
        this.textElement = this.container.querySelector('.notification-text');
        this.closeButton = this.container.querySelector('.notification-close');
        
        if (this.closeButton) {
            this.closeButton.addEventListener('click', () => this.hide());
        }
        
        this.initialized = true;
    }

    show(message, type = 'success', duration = 3000) {
        this.init();
        if (!this.initialized || !this.container || !this.textElement) return;
        
        this.textElement.textContent = message;
        this.container.className = `notification ${type}`;
        this.container.style.display = 'flex';
        
        if (duration > 0) {
            setTimeout(() => this.hide(), duration);
        }
    }

    hide() {
        if (this.container) {
            this.container.style.display = 'none';
        }
    }

    success(message, duration = 3000) {
        this.show(message, 'success', duration);
    }

    error(message, duration = 5000) {
        this.show(message, 'error', duration);
    }

    warning(message, duration = 4000) {
        this.show(message, 'warning', duration);
    }
}

// 创建全局通知实例
const notification = new NotificationSystem();

// 加载状态管理
class LoadingManager {
    constructor() {
        this.overlay = null;
        this.isLoading = false;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        this.overlay = document.getElementById('loadingOverlay');
        this.initialized = true;
    }

    show(message = 'AI正在处理中...') {
        this.init();
        if (this.isLoading || !this.overlay) return;
        
        this.isLoading = true;
        const textElement = this.overlay.querySelector('p');
        if (textElement) {
            textElement.textContent = message;
        }
        this.overlay.style.display = 'flex';
    }

    hide() {
        this.isLoading = false;
        if (this.overlay) {
            this.overlay.style.display = 'none';
        }
    }
}

// 创建全局加载管理实例
const loading = new LoadingManager();

// 工具函数
const utils = {
    // 格式化日期
    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        
        // 小于1分钟
        if (diff < 60000) {
            return '刚刚';
        }
        
        // 小于1小时
        if (diff < 3600000) {
            const minutes = Math.floor(diff / 60000);
            return `${minutes}分钟前`;
        }
        
        // 小于1天
        if (diff < 86400000) {
            const hours = Math.floor(diff / 3600000);
            return `${hours}小时前`;
        }
        
        // 小于7天
        if (diff < 604800000) {
            const days = Math.floor(diff / 86400000);
            return `${days}天前`;
        }
        
        // 超过7天显示具体日期
        return date.toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    },

    // 截取文本预览
    truncateText(text, maxLength = 100) {
        if (!text) return '';
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    },

    // 计算字数
    countWords(text) {
        if (!text) return 0;
        // 中文字符和英文单词分别计算
        const chineseChars = (text.match(/[\u4e00-\u9fff]/g) || []).length;
        const englishWords = (text.match(/[a-zA-Z]+/g) || []).length;
        return chineseChars + englishWords;
    },

    // 防抖函数
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // 节流函数
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    // 生成唯一ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    // 安全的JSON解析
    safeJsonParse(str, defaultValue = null) {
        try {
            return JSON.parse(str);
        } catch (e) {
            return defaultValue;
        }
    },

    // 检查是否为空
    isEmpty(value) {
        return value === null || value === undefined || value === '' || 
               (Array.isArray(value) && value.length === 0) ||
               (typeof value === 'object' && Object.keys(value).length === 0);
    }
};

// 错误处理
window.addEventListener('unhandledrejection', (event) => {
    console.error('未处理的Promise拒绝:', event.reason);
    notification.error('发生了一个错误，请稍后重试');
});

window.addEventListener('error', (event) => {
    console.error('JavaScript错误:', event.error);
    notification.error('应用程序遇到错误，请刷新页面');
});
from flask import Blueprint, request, jsonify
from database import get_db_connection
import json
from datetime import datetime

task_bp = Blueprint('task', __name__)

# 项目相关API
@task_bp.route('/api/projects', methods=['GET'])
def get_projects():
    """获取所有项目"""
    try:
        conn = get_db_connection()
        projects = conn.execute(
            'SELECT * FROM projects ORDER BY created_at DESC'
        ).fetchall()
        conn.close()
        
        return jsonify({
            'success': True,
            'data': [dict(project) for project in projects]
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@task_bp.route('/api/projects', methods=['POST'])
def create_project():
    """创建新项目"""
    try:
        data = request.get_json()
        name = data.get('name')
        description = data.get('description', '')
        color = data.get('color', '#007AFF')
        
        if not name:
            return jsonify({'success': False, 'error': '项目名称不能为空'}), 400
        
        conn = get_db_connection()
        cursor = conn.execute(
            'INSERT INTO projects (name, description, color) VALUES (?, ?, ?)',
            (name, description, color)
        )
        project_id = cursor.lastrowid
        conn.commit()
        conn.close()
        
        return jsonify({
            'success': True,
            'data': {'id': project_id, 'name': name, 'description': description, 'color': color}
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@task_bp.route('/api/projects/<int:project_id>', methods=['PUT'])
def update_project(project_id):
    """更新项目"""
    try:
        data = request.get_json()
        name = data.get('name')
        description = data.get('description')
        color = data.get('color')
        
        if not name:
            return jsonify({'success': False, 'error': '项目名称不能为空'}), 400
        
        conn = get_db_connection()
        conn.execute(
            'UPDATE projects SET name = ?, description = ?, color = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            (name, description, color, project_id)
        )
        conn.commit()
        conn.close()
        
        return jsonify({'success': True, 'message': '项目更新成功'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@task_bp.route('/api/projects/<int:project_id>', methods=['DELETE'])
def delete_project(project_id):
    """删除项目"""
    try:
        conn = get_db_connection()
        conn.execute('DELETE FROM projects WHERE id = ?', (project_id,))
        conn.commit()
        conn.close()
        
        return jsonify({'success': True, 'message': '项目删除成功'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# 任务相关API
@task_bp.route('/api/tasks', methods=['GET'])
def get_tasks():
    """获取任务列表"""
    try:
        project_id = request.args.get('project_id')
        status = request.args.get('status')
        
        conn = get_db_connection()
        
        query = '''
            SELECT t.*, p.name as project_name, p.color as project_color 
            FROM tasks t 
            JOIN projects p ON t.project_id = p.id 
            WHERE 1=1
        '''
        params = []
        
        if project_id:
            query += ' AND t.project_id = ?'
            params.append(project_id)
        
        if status:
            query += ' AND t.status = ?'
            params.append(status)
        
        query += ' ORDER BY t.created_at DESC'
        
        tasks = conn.execute(query, params).fetchall()
        conn.close()
        
        return jsonify({
            'success': True,
            'data': [dict(task) for task in tasks]
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@task_bp.route('/api/tasks', methods=['POST'])
def create_task():
    """创建新任务"""
    try:
        data = request.get_json()
        project_id = data.get('project_id')
        title = data.get('title')
        description = data.get('description', '')
        due_date = data.get('due_date')
        assignee = data.get('assignee', '')
        priority = data.get('priority', 'medium')
        status = data.get('status', 'todo')
        
        if not project_id or not title:
            return jsonify({'success': False, 'error': '项目ID和任务标题不能为空'}), 400
        
        conn = get_db_connection()
        cursor = conn.execute(
            '''INSERT INTO tasks (project_id, title, description, due_date, assignee, priority, status) 
               VALUES (?, ?, ?, ?, ?, ?, ?)''',
            (project_id, title, description, due_date, assignee, priority, status)
        )
        task_id = cursor.lastrowid
        conn.commit()
        conn.close()
        
        return jsonify({
            'success': True,
            'data': {
                'id': task_id,
                'project_id': project_id,
                'title': title,
                'description': description,
                'due_date': due_date,
                'assignee': assignee,
                'priority': priority,
                'status': status
            }
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@task_bp.route('/api/tasks/<int:task_id>', methods=['PUT'])
def update_task(task_id):
    """更新任务"""
    try:
        data = request.get_json()
        title = data.get('title')
        description = data.get('description')
        due_date = data.get('due_date')
        assignee = data.get('assignee')
        priority = data.get('priority')
        status = data.get('status')
        
        if not title:
            return jsonify({'success': False, 'error': '任务标题不能为空'}), 400
        
        conn = get_db_connection()
        conn.execute(
            '''UPDATE tasks SET title = ?, description = ?, due_date = ?, assignee = ?, 
               priority = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?''',
            (title, description, due_date, assignee, priority, status, task_id)
        )
        conn.commit()
        conn.close()
        
        return jsonify({'success': True, 'message': '任务更新成功'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@task_bp.route('/api/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    """删除任务"""
    try:
        conn = get_db_connection()
        conn.execute('DELETE FROM tasks WHERE id = ?', (task_id,))
        conn.commit()
        conn.close()
        
        return jsonify({'success': True, 'message': '任务删除成功'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@task_bp.route('/api/tasks/<int:task_id>/status', methods=['PUT'])
def update_task_status(task_id):
    """更新任务状态"""
    try:
        data = request.get_json()
        status = data.get('status')
        
        if status not in ['todo', 'in_progress', 'completed']:
            return jsonify({'success': False, 'error': '无效的任务状态'}), 400
        
        conn = get_db_connection()
        conn.execute(
            'UPDATE tasks SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            (status, task_id)
        )
        conn.commit()
        conn.close()
        
        return jsonify({'success': True, 'message': '任务状态更新成功'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# 统计相关API
@task_bp.route('/api/tasks/stats', methods=['GET'])
def get_task_stats():
    """获取任务统计信息"""
    try:
        project_id = request.args.get('project_id')
        
        conn = get_db_connection()
        
        query = 'SELECT status, COUNT(*) as count FROM tasks'
        params = []
        
        if project_id:
            query += ' WHERE project_id = ?'
            params.append(project_id)
        
        query += ' GROUP BY status'
        
        stats = conn.execute(query, params).fetchall()
        conn.close()
        
        result = {'todo': 0, 'in_progress': 0, 'completed': 0}
        for stat in stats:
            result[stat['status']] = stat['count']
        
        return jsonify({
            'success': True,
            'data': result
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
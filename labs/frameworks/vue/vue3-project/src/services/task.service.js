import apiClient from './http.service'

class TaskService {
  /**
   * Get all tasks
   * @returns {Promise<Array>} - List of tasks
   */
  async getAllTasks() {
    return apiClient.get('/tasks')
  }

  /**
   * Get task by ID
   * @param {string|number} id - Task ID
   * @returns {Promise<Object>} - Task data
   */
  async getTaskById(id) {
    return apiClient.get(`/tasks/${id}`)
  }

  /**
   * Create new task
   * @param {Object} taskData - Task data
   * @returns {Promise<Object>} - Created task
   */
  async createTask(taskData) {
    return apiClient.post('/tasks', taskData)
  }

  /**
   * Update task
   * @param {string|number} id - Task ID
   * @param {Object} taskData - Updated task data
   * @returns {Promise<Object>} - Updated task
   */
  async updateTask(id, taskData) {
    return apiClient.put(`/tasks/${id}`, taskData)
  }

  /**
   * Delete task
   * @param {string|number} id - Task ID
   * @returns {Promise<Object>} - Response message
   */
  async deleteTask(id) {
    return apiClient.delete(`/tasks/${id}`)
  }

  /**
   * Get tasks by status
   * @param {string} status - Task status
   * @returns {Promise<Array>} - List of filtered tasks
   */
  async getTasksByStatus(status) {
    return apiClient.get(`/tasks/status/${status}`)
  }
}

export default new TaskService()

import apiClient from './http.service'

class UserService {
  /**
   * Get user profile
   * @returns {Promise<Object>} - User profile data
   */
  async getUserProfile() {
    return apiClient.get('/users/profile')
  }

  /**
   * Update user profile
   * @param {Object} userData - Updated user data
   * @returns {Promise<Object>} - Updated user profile
   */
  async updateUserProfile(userData) {
    return apiClient.put('/users/profile', userData)
  }

  /**
   * Get all users (admin only)
   * @returns {Promise<Array>} - List of users
   */
  async getAllUsers() {
    return apiClient.get('/users')
  }

  /**
   * Get user by ID (admin only)
   * @param {string|number} id - User ID
   * @returns {Promise<Object>} - User data
   */
  async getUserById(id) {
    return apiClient.get(`/users/${id}`)
  }

  /**
   * Update user by ID (admin only)
   * @param {string|number} id - User ID
   * @param {Object} userData - Updated user data
   * @returns {Promise<Object>} - Updated user
   */
  async updateUser(id, userData) {
    return apiClient.put(`/users/${id}`, userData)
  }

  /**
   * Delete user by ID (admin only)
   * @param {string|number} id - User ID
   * @returns {Promise<Object>} - Response message
   */
  async deleteUser(id) {
    return apiClient.delete(`/users/${id}`)
  }
}

export default new UserService()

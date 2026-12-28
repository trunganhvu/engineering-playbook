import apiClient from './http.service'

class AuthService {
  /**
   * Login user
   * @param {string} username - User's username
   * @param {string} password - User's password
   * @returns {Promise<Object>} - User data with token
   */
  async login(username, password) {
    return apiClient.post('/auth/login', { username, password })
  }

  /**
   * Register new user
   * @param {Object} userData - User registration data
   * @returns {Promise<Object>} - Created user data
   */
  async register(userData) {
    return apiClient.post('/auth/register', userData)
  }

  /**
   * Get current user data
   * @returns {Promise<Object>} - User profile data
   */
  async getCurrentUser() {
    return apiClient.get('/auth/me')
  }

  /**
   * Request password reset
   * @param {string} email - User's email
   * @returns {Promise<Object>} - Response message
   */
  async requestPasswordReset(email) {
    return apiClient.post('/auth/forgot-password', { email })
  }

  /**
   * Reset password with token
   * @param {string} token - Reset token
   * @param {string} newPassword - New password
   * @returns {Promise<Object>} - Response message
   */
  async resetPassword(token, newPassword) {
    return apiClient.post('/auth/reset-password', { token, newPassword })
  }

  /**
   * Change password (authenticated)
   * @param {string} currentPassword - Current password
   * @param {string} newPassword - New password
   * @returns {Promise<Object>} - Response message
   */
  async changePassword(currentPassword, newPassword) {
    return apiClient.post('/auth/change-password', { currentPassword, newPassword })
  }
}

export default new AuthService()

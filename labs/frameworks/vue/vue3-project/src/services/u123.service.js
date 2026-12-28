import apiClient from './http.service'

/**
 * Service đặc biệt cho người dùng u123
 */
class U123Service {
  /**
   * Đăng nhập đặc biệt cho u123
   * @param {string} username - Username (phải là u123)
   * @param {string} password - Password (phải là u123)
   * @returns {Promise<Object>} - Dữ liệu người dùng với token và thông tin đặc biệt
   */
  async login(username, password) {
    return apiClient.post('/api/auth/login/u123', { username, password })
  }

  /**
   * Lấy thống kê của người dùng u123
   * @returns {Promise<Object>} - Dữ liệu thống kê
   */
  async getStatistics() {
    return apiClient.get('/api/users/u123/statistics')
  }

  /**
   * Kiểm tra xem người dùng hiện tại có phải là u123 không
   * @param {Object} user - Đối tượng người dùng
   * @returns {boolean} - True nếu là u123, ngược lại là false
   */
  isU123User(user) {
    return user && user.username === 'u123'
  }

  /**
   * Kiểm tra xem người dùng có quyền đặc biệt không
   * @param {Object} user - Đối tượng người dùng
   * @returns {boolean} - True nếu có quyền đặc biệt, ngược lại là false
   */
  hasSpecialAccess(user) {
    return user && user.specialAccess === true
  }
}

export default new U123Service()

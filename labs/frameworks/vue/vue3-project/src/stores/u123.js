import { defineStore } from 'pinia'
import { ref } from 'vue'
import u123Service from '@/services/u123.service'
import { useAuthStore } from './auth'

export const useU123Store = defineStore('u123', () => {
  const user = ref(null)
  const isLoggedIn = ref(false)
  const token = ref('')
  const statistics = ref(null)
  const loading = ref(false)
  const error = ref(null)

  // Login action
  const login = async (username, password) => {
    if (username !== 'u123' || password !== 'u123') {
      throw new Error('This store only works with username: u123, password: u123')
    }

    loading.value = true
    error.value = null

    try {
      const response = await u123Service.login(username, password)
      token.value = response.token
      user.value = response.user
      isLoggedIn.value = true
      
      // Save token to localStorage
      localStorage.setItem('u123-token', token.value)
      
      return response
    } catch (err) {
      error.value = err.message || 'Failed to login'
      logout() // Clear any partial data
      throw err
    } finally {
      loading.value = false
    }
  }

  // Logout action
  const logout = () => {
    user.value = null
    isLoggedIn.value = false
    token.value = ''
    statistics.value = null
    localStorage.removeItem('u123-token')
    
    // Also logout from the main auth store
    const authStore = useAuthStore()
    authStore.logout()
  }

  // Get user statistics
  const getStatistics = async () => {
    loading.value = true
    error.value = null
    
    try {
      const data = await u123Service.getStatistics()
      statistics.value = data
      return data
    } catch (err) {
      error.value = err.message || 'Failed to get statistics'
      throw err
    } finally {
      loading.value = false
    }
  }

  // Check if user is u123
  const isU123User = () => {
    return user.value && user.value.username === 'u123'
  }

  // Check if user has special access
  const hasSpecialAccess = () => {
    return user.value && user.value.specialAccess === true
  }

  return {
    user,
    isLoggedIn,
    token,
    statistics,
    loading,
    error,
    login,
    logout,
    getStatistics,
    isU123User,
    hasSpecialAccess
  }
})

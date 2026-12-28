import { defineStore } from 'pinia'
import { ref } from 'vue'
import authService from '@/services/auth.service'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const isLoggedIn = ref(false)
  const token = ref(localStorage.getItem('user-token') || '')

  // Login action
  const login = async (username, password) => {
    try {
      const response = await authService.login(username, password)
      token.value = response.token
      user.value = response.user
      isLoggedIn.value = true
      
      // Save token to localStorage
      localStorage.setItem('user-token', token.value)
      
      return response
    } catch (error) {
      logout() // Clear any partial data
      throw error
    }
  }

  // Logout action
  const logout = () => {
    user.value = null
    isLoggedIn.value = false
    token.value = ''
    localStorage.removeItem('user-token')
  }

  // Check if user is authenticated
  const checkAuthStatus = async () => {
    if (!token.value) {
      return false
    }

    try {
      const userData = await authService.getCurrentUser()
      user.value = userData
      isLoggedIn.value = true
      return true
    } catch (error) {
      logout() // Token might be invalid or expired
      return false
    }
  }

  return {
    user,
    isLoggedIn,
    token,
    login,
    logout,
    checkAuthStatus
  }
})

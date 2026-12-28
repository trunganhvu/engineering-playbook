import { defineStore } from 'pinia'
import { ref } from 'vue'
import userService from '@/services/user.service'
import { useAuthStore } from './auth'

export const useUserStore = defineStore('user', () => {
  const users = ref([])
  const currentUser = ref(null)
  const isLoading = ref(false)
  const error = ref(null)

  // Get current user profile
  const getCurrentUser = async () => {
    const authStore = useAuthStore()
    
    if (!authStore.isLoggedIn) {
      return null
    }
    
    isLoading.value = true
    error.value = null
    
    try {
      const userData = await userService.getUserProfile()
      currentUser.value = userData
      return userData
    } catch (err) {
      error.value = err.message || 'Failed to fetch user profile'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  // Check authentication status
  const checkAuthStatus = async () => {
    const authStore = useAuthStore()
    return await authStore.checkAuthStatus()
  }

  // Update user profile
  const updateProfile = async (userData) => {
    isLoading.value = true
    error.value = null
    
    try {
      const updatedUser = await userService.updateUserProfile(userData)
      currentUser.value = updatedUser
      return updatedUser
    } catch (err) {
      error.value = err.message || 'Failed to update profile'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  // Get all users (admin only)
  const getAllUsers = async () => {
    isLoading.value = true
    error.value = null
    
    try {
      const allUsers = await userService.getAllUsers()
      users.value = allUsers
      return allUsers
    } catch (err) {
      error.value = err.message || 'Failed to fetch users'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  return {
    users,
    currentUser,
    isLoading,
    error,
    getCurrentUser,
    checkAuthStatus,
    updateProfile,
    getAllUsers
  }
})

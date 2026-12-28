import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '../utils/api.js'

export const useUserStore = defineStore('user', () => {
  const currentUser = ref(null)
  const users = ref([])
  const roles = ref([])
  const menus = ref([])

  const loadCurrentUser = async () => {
    try {
      const response = await api.get('/users/me')
      currentUser.value = response.data
      return response.data
    } catch (error) {
      console.error('Error loading current user:', error)
      throw error
    }
  }

  const loadUsers = async () => {
    try {
      const response = await api.get('/users')
      users.value = response.data
      return response.data
    } catch (error) {
      console.error('Error loading users:', error)
      throw error
    }
  }

  const createUser = async (userData) => {
    try {
      const response = await api.post('/users', userData)
      await loadUsers()
      return response.data
    } catch (error) {
      console.error('Error creating user:', error)
      throw error
    }
  }

  const updateUser = async (userId, userData) => {
    try {
      const response = await api.put(`/users/${userId}`, userData)
      await loadUsers()
      return response.data
    } catch (error) {
      console.error('Error updating user:', error)
      throw error
    }
  }

  const deleteUser = async (userId) => {
    try {
      await api.delete(`/users/${userId}`)
      await loadUsers()
    } catch (error) {
      console.error('Error deleting user:', error)
      throw error
    }
  }

  const loadRoles = async () => {
    try {
      const response = await api.get('/roles')
      roles.value = response.data
      return response.data
    } catch (error) {
      console.error('Error loading roles:', error)
      throw error
    }
  }

  const loadMenus = async () => {
    try {
      const response = await api.get('/menus')
      menus.value = response.data
      return response.data
    } catch (error) {
      console.error('Error loading menus:', error)
      throw error
    }
  }

  return {
    currentUser,
    users,
    roles,
    menus,
    loadCurrentUser,
    loadUsers,
    createUser,
    updateUser,
    deleteUser,
    loadRoles,
    loadMenus
  }
}) 
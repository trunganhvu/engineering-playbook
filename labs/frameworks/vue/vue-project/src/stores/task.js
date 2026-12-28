import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '../utils/api.js'

export const useTaskStore = defineStore('task', () => {
  const tasks = ref([])
  const taskStatuses = ref([
    { label: 'To Do', value: 'todo' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'Review', value: 'review' },
    { label: 'Done', value: 'done' }
  ])

  const loadTasks = async () => {
    try {
      const response = await api.get('/tasks')
      tasks.value = response.data
      return response.data
    } catch (error) {
      console.error('Error loading tasks:', error)
      throw error
    }
  }

  const createTask = async (taskData) => {
    try {
      const response = await api.post('/tasks', taskData)
      await loadTasks()
      return response.data
    } catch (error) {
      console.error('Error creating task:', error)
      throw error
    }
  }

  const updateTask = async (taskId, taskData) => {
    try {
      const response = await api.put(`/tasks/${taskId}`, taskData)
      await loadTasks()
      return response.data
    } catch (error) {
      console.error('Error updating task:', error)
      throw error
    }
  }

  const deleteTask = async (taskId) => {
    try {
      await api.delete(`/tasks/${taskId}`)
      await loadTasks()
    } catch (error) {
      console.error('Error deleting task:', error)
      throw error
    }
  }

  return {
    tasks,
    taskStatuses,
    loadTasks,
    createTask,
    updateTask,
    deleteTask
  }
}) 
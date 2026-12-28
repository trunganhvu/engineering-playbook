import { defineStore } from 'pinia'
import { ref } from 'vue'
import taskService from '@/services/task.service'

export const useTaskStore = defineStore('task', () => {
  const tasks = ref([])
  const isLoading = ref(false)
  const error = ref(null)

  // Fetch all tasks
  const fetchTasks = async () => {
    isLoading.value = true
    error.value = null
    
    try {
      const response = await taskService.getAllTasks()
      tasks.value = response
      return response
    } catch (err) {
      error.value = err.message || 'Failed to fetch tasks'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  // Add a new task
  const addTask = async (taskData) => {
    isLoading.value = true
    error.value = null
    
    try {
      const newTask = await taskService.createTask(taskData)
      tasks.value.push(newTask)
      return newTask
    } catch (err) {
      error.value = err.message || 'Failed to add task'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  // Update a task
  const updateTask = async (id, taskData) => {
    isLoading.value = true
    error.value = null
    
    try {
      const updatedTask = await taskService.updateTask(id, taskData)
      const index = tasks.value.findIndex(task => task.id === id)
      if (index !== -1) {
        tasks.value[index] = updatedTask
      }
      return updatedTask
    } catch (err) {
      error.value = err.message || 'Failed to update task'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  // Delete a task
  const deleteTask = async (id) => {
    isLoading.value = true
    error.value = null
    
    try {
      await taskService.deleteTask(id)
      tasks.value = tasks.value.filter(task => task.id !== id)
      return true
    } catch (err) {
      error.value = err.message || 'Failed to delete task'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  // Complete a task
  const completeTask = async (id) => {
    isLoading.value = true
    error.value = null
    
    try {
      const updatedTask = await taskService.updateTask(id, { status: 'completed' })
      const index = tasks.value.findIndex(task => task.id === id)
      if (index !== -1) {
        tasks.value[index] = updatedTask
      }
      return updatedTask
    } catch (err) {
      error.value = err.message || 'Failed to complete task'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  return {
    tasks,
    isLoading,
    error,
    fetchTasks,
    addTask,
    updateTask,
    deleteTask,
    completeTask
  }
})

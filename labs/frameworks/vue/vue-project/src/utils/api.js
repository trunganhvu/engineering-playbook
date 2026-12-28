import axios from 'axios'
import { encryptionService } from './encryption.js'
import { useAuthStore } from '../stores/auth.js'

// Create axios instance with secure defaults
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest' // Helps prevent CSRF
  },
  withCredentials: true // Send cookies with cross-origin requests when needed
})

// Request interceptor for encryption and authentication
api.interceptors.request.use(
  async (config) => {
    const authStore = useAuthStore()
    
    // Add authorization header if token exists
    if (authStore.accessToken) {
      config.headers.Authorization = `Bearer ${authStore.accessToken}`
    }
    
    // Add CSRF token if available (should be set by the backend)
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
    if (csrfToken) {
      config.headers['X-CSRF-Token'] = csrfToken
    }
    
    // Encrypt request body if data exists
    if (config.data && authStore.currentUser?.privateKey) {
      try {
        const encryptedData = encryptionService.encryptData(
          config.data, 
          authStore.currentUser.privateKey
        )
        config.data = { data: encryptedData }
      } catch (error) {
        console.error('Request encryption failed:', error)
        // Continue with unencrypted data rather than failing the request
      }
    }
    
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for decryption and token refresh
api.interceptors.response.use(
  async (response) => {
    const authStore = useAuthStore()
    
    // Decrypt response data if encrypted
    if (response.data?.data && authStore.currentUser?.privateKey) {
      try {
        response.data = encryptionService.decryptData(
          response.data.data, 
          authStore.currentUser.privateKey
        )
      } catch (error) {
        console.error('Response decryption failed:', error)
        // Return original response if decryption fails
      }
    }
    
    return response
  },
  async (error) => {
    const authStore = useAuthStore()
    const originalRequest = error.config
    
    // Prevent infinite loop of refresh attempts
    if (originalRequest._retry) {
      return Promise.reject(error)
    }
    
    // Handle token refresh on 401 errors
    if (error.response?.status === 401 && authStore.refreshToken && !originalRequest._retry) {
      originalRequest._retry = true
      
      try {
        const refreshSuccess = await authStore.refreshAccessToken()
        if (refreshSuccess) {
          // Update the authorization header
          originalRequest.headers.Authorization = `Bearer ${authStore.accessToken}`
          return api(originalRequest)
        } else {
          // If refresh failed, redirect to login
          authStore.logout()
          window.location.href = '/login'
          return Promise.reject(error)
        }
      } catch (refreshError) {
        authStore.logout()
        window.location.href = '/login'
        return Promise.reject(refreshError)
      }
    }
    
    // Handle other error cases
    if (error.response?.status === 403) {
      console.error('Access forbidden:', error.response.data)
    } else if (error.response?.status === 500) {
      console.error('Server error:', error.response.data)
    }
    
    return Promise.reject(error)
  }
)

// Secure HTTP methods
export default {
  async get(url, config = {}) {
    return api.get(url, config)
  },
  
  async post(url, data = {}, config = {}) {
    return api.post(url, data, config)
  },
  
  async put(url, data = {}, config = {}) {
    return api.put(url, data, config)
  },
  
  async delete(url, config = {}) {
    return api.delete(url, config)
  },
  
  // The underlying axios instance
  instance: api
} 
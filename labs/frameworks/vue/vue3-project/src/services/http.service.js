import axios from 'axios'

// Create axios instance with base configuration
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000 // 10 seconds
})

// Request interceptor for adding auth token
apiClient.interceptors.request.use(
  config => {
    const token = localStorage.getItem('user-token')
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// Response interceptor for handling common errors
apiClient.interceptors.response.use(
  response => {
    return response.data
  },
  error => {
    const { response } = error
    
    // Handle different error statuses
    if (response) {
      switch (response.status) {
        case 401:
          // Unauthorized - clear token and redirect to login
          localStorage.removeItem('user-token')
          // You could use router here if needed
          break
        case 403:
          // Forbidden
          console.error('Access forbidden')
          break
        case 404:
          // Not found
          console.error('Resource not found')
          break
        case 500:
          // Server error
          console.error('Server error')
          break
        default:
          console.error(`Error with status code: ${response.status}`)
      }
      
      // Return the error message from the server if available
      const errorMessage = response.data && response.data.message 
        ? response.data.message 
        : 'An unexpected error occurred'
        
      return Promise.reject(new Error(errorMessage))
    }
    
    // Network error or other issues
    return Promise.reject(new Error('Network error or server is unavailable'))
  }
)

export default apiClient

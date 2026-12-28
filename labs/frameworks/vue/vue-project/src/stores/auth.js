import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../utils/api.js'
import { encryptionService } from '../utils/encryption.js'
import * as jwtDecode from 'jwt-decode'

export const useAuthStore = defineStore('auth', () => {
  // State
  const accessToken = ref(sessionStorage.getItem('accessToken') || null)
  const refreshToken = ref(localStorage.getItem('refreshToken') || null)
  const currentUser = ref(JSON.parse(sessionStorage.getItem('currentUser') || 'null'))
  const isAuthenticated = computed(() => !!accessToken.value && !isTokenExpired(accessToken.value))
  const tokenExpiryTime = ref(null)
  const refreshTokenTimeout = ref(null)
  const initialized = ref(false)

  // Check if token is expired
  const isTokenExpired = (token) => {
    if (!token) return true
    try {
      const decoded = jwtDecode.jwtDecode(token)
      const currentTime = Date.now() / 1000
      return decoded.exp < currentTime
    } catch (error) {
      console.error('Error decoding token:', error)
      return true
    }
  }

  // Set up automatic token refresh before expiry
  const setupTokenRefresh = (token) => {
    if (!token) return
    
    try {
      const decoded = jwtDecode.jwtDecode(token)
      const expiryTime = decoded.exp * 1000 // Convert to milliseconds
      tokenExpiryTime.value = expiryTime
      
      // Clear any existing timeout
      if (refreshTokenTimeout.value) {
        clearTimeout(refreshTokenTimeout.value)
      }
      
      // Set timeout to refresh token 1 minute before expiry
      const timeUntilRefresh = expiryTime - Date.now() - (60 * 1000)
      if (timeUntilRefresh > 0) {
        refreshTokenTimeout.value = setTimeout(async () => {
          await refreshAccessToken()
        }, timeUntilRefresh)
      } else {
        // Token is about to expire or already expired
        refreshAccessToken()
      }
    } catch (error) {
      console.error('Error setting up token refresh:', error)
    }
  }

  // Actions
  const login = async (credentials) => {
    try {
      const hashedPassword = encryptionService.hashPassword(credentials.password)
      const response = await api.post('/auth/login', {
        username: credentials.username,
        password: hashedPassword
      })

      const { accessToken: token, refreshToken: refresh, user } = response.data
      
      // Store tokens securely
      storeAuthData(token, refresh, user)
      
      return { success: true }
    } catch (error) {
      console.error('Login error:', error)
      return { success: false, error: error.response?.data?.message || 'Login failed' }
    }
  }

  const loginWithMicrosoft = async (microsoftToken) => {
    try {
      const response = await api.post('/auth/microsoft', {
        token: microsoftToken
      })

      const { accessToken: token, refreshToken: refresh, user } = response.data
      
      // Store tokens securely
      storeAuthData(token, refresh, user)
      
      return { success: true }
    } catch (error) {
      console.error('Microsoft login error:', error)
      return { success: false, error: error.response?.data?.message || 'Microsoft login failed' }
    }
  }

  const storeAuthData = (token, refresh, user) => {
    accessToken.value = token
    refreshToken.value = refresh
    currentUser.value = user
    
    // Store access token in sessionStorage (cleared when browser tab is closed)
    sessionStorage.setItem('accessToken', token)
    
    // Store refresh token in localStorage (persists even after tab is closed)
    localStorage.setItem('refreshToken', refresh)
    
    // Store user data in sessionStorage
    sessionStorage.setItem('currentUser', JSON.stringify(user))
    
    // Set up token refresh
    setupTokenRefresh(token)
  }

  const refreshAccessToken = async () => {
    if (!refreshToken.value) return false
    
    try {
      const response = await api.post('/auth/refresh', {
        refreshToken: refreshToken.value
      })

      const { accessToken: token } = response.data
      accessToken.value = token
      sessionStorage.setItem('accessToken', token)
      
      // Set up token refresh for the new token
      setupTokenRefresh(token)
      
      return true
    } catch (error) {
      console.error('Token refresh error:', error)
      // If refresh fails, logout the user
      logout()
      return false
    }
  }

  const checkSession = async () => {
    // First check if token is expired
    if (isTokenExpired(accessToken.value)) {
      const refreshSuccess = await refreshAccessToken()
      if (!refreshSuccess) return false
    }
    
    try {
      // Ping the server to verify the token is still valid
      await api.get('/auth/ping')
      return true
    } catch (error) {
      return false
    }
  }

  const logout = () => {
    // Clear the refresh token timeout
    if (refreshTokenTimeout.value) {
      clearTimeout(refreshTokenTimeout.value)
      refreshTokenTimeout.value = null
    }
    
    // Clear all auth data
    accessToken.value = null
    refreshToken.value = null
    currentUser.value = null
    tokenExpiryTime.value = null
    
    sessionStorage.removeItem('accessToken')
    sessionStorage.removeItem('currentUser')
    localStorage.removeItem('refreshToken')
  }

  const initialize = async () => {
    if (accessToken.value) {
      if (isTokenExpired(accessToken.value)) {
        if (refreshToken.value) {
          const refreshSuccess = await refreshAccessToken()
          if (!refreshSuccess) {
            logout()
          }
        } else {
          logout()
        }
      } else {
        // Token is valid, set up refresh
        setupTokenRefresh(accessToken.value)
      }
    }
    
    initialized.value = true
  }

  return {
    accessToken,
    refreshToken,
    currentUser,
    isAuthenticated,
    tokenExpiryTime,
    initialized,
    login,
    loginWithMicrosoft,
    refreshAccessToken,
    checkSession,
    logout,
    initialize
  }
}) 
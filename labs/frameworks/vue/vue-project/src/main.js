import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'
import ConfirmationService from 'primevue/confirmationservice'

import App from './App.vue'
import { useAuthStore } from './stores/auth'
import { useUserStore } from './stores/user'

// Import PrimeVue styles
import 'primevue/resources/themes/lara-light-blue/theme.css'
import 'primevue/resources/primevue.min.css'
import 'primeicons/primeicons.css'

// Import global styles
import './assets/main.css'

// Security configurations
const securityConfig = {
  // Content Security Policy (CSP) settings
  csp: {
    enabled: true,
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      imgSrc: ["'self'", 'data:', 'blob:'],
      connectSrc: ["'self'", 'https://api.example.com'], // Update with your API domain
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"]
    }
  }
}

// Apply CSP if enabled
if (securityConfig.csp.enabled && typeof document !== 'undefined') {
  const cspDirectives = Object.entries(securityConfig.csp.directives)
    .map(([key, values]) => `${key} ${values.join(' ')}`)
    .join('; ')
  
  const meta = document.createElement('meta')
  meta.setAttribute('http-equiv', 'Content-Security-Policy')
  meta.setAttribute('content', cspDirectives)
  document.head.appendChild(meta)
}

// Router configuration
const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('./views/Login.vue'),
      meta: { requiresAuth: false }
    },
    {
      path: '/',
      name: 'Dashboard',
      component: () => import('./views/Dashboard.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/users',
      name: 'UserManagement',
      component: () => import('./views/UserManagement.vue'),
      meta: { requiresAuth: true, roles: ['admin'] }
    },
    {
      path: '/tasks',
      name: 'TaskManagement',
      component: () => import('./views/TaskManagement.vue'),
      meta: { requiresAuth: true, roles: ['admin', 'lead'] }
    },
    {
      path: '/roles',
      name: 'RoleManagement',
      component: () => import('./views/RoleManagement.vue'),
      meta: { requiresAuth: true, roles: ['admin'] }
    },
    {
      path: '/menus',
      name: 'MenuManagement',
      component: () => import('./views/MenuManagement.vue'),
      meta: { requiresAuth: true, roles: ['admin'] }
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('./views/NotFound.vue'),
      meta: { requiresAuth: false }
    }
  ]
})

// Navigation guard with improved security
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  const userStore = useUserStore()

  // Initialize auth store if not already done
  if (!authStore.initialized) {
    await authStore.initialize()
  }

  // Check if route requires authentication
  if (to.meta.requiresAuth) {
    if (!authStore.isAuthenticated) {
      // Save the intended destination for redirect after login
      sessionStorage.setItem('redirectPath', to.fullPath)
      next({ name: 'Login', query: { redirect: to.fullPath } })
      return
    }

    // Check session validity
    const sessionValid = await authStore.checkSession()
    if (!sessionValid) {
      authStore.logout()
      sessionStorage.setItem('redirectPath', to.fullPath)
      next({ name: 'Login', query: { redirect: to.fullPath } })
      return
    }

    // Load user data if not already loaded
    if (!userStore.currentUser) {
      try {
        await userStore.loadCurrentUser()
      } catch (error) {
        console.error('Failed to load user data:', error)
        authStore.logout()
        next({ name: 'Login' })
        return
      }
    }

    // Check role-based access
    if (to.meta.roles && !to.meta.roles.includes(userStore.currentUser?.role)) {
      next({ name: 'Dashboard' }) // Redirect to dashboard if not authorized
      return
    }
  } else if (to.name === 'Login' && authStore.isAuthenticated) {
    // Redirect to dashboard if already logged in
    next({ name: 'Dashboard' })
    return
  }

  next()
})

// Create and configure app
const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.use(PrimeVue, {
  ripple: true,
  inputStyle: 'outlined'
})
app.use(ToastService)
app.use(ConfirmationService)

// Global error handler
app.config.errorHandler = (error, instance, info) => {
  console.error('Global error:', error)
  console.error('Error info:', info)
  
  // Log to monitoring service in production
  if (import.meta.env.PROD) {
    // Example: logErrorToService(error, info)
  }
}

// Mount the app
app.mount('#app')

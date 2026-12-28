import './assets/main.css'
import 'primeicons/primeicons.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config'

import App from './App.vue'
import router from './router'

// Import MSW for development
import { worker } from './mocks/browser'

// Start the MSW worker in development mode
async function startMSW() {
  if (import.meta.env.DEV) {
    try {
      await worker.start({
        onUnhandledRequest: 'bypass'
      })
      console.log('MSW started successfully!')
    } catch (error) {
      console.error('Error starting MSW:', error)
    }
  }
}

startMSW()

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(PrimeVue, { ripple: true })

app.mount('#app')

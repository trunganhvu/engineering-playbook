import { setupWorker } from 'msw'
import { handlers } from './handlers'

// Setup MSW worker
export const worker = setupWorker(...handlers)

// Function to start the worker
export const setupMockWorker = () => {
  // Log any MSW runtime errors to the console
  worker.start({
    onUnhandledRequest: 'bypass', // Don't warn about unhandled requests
  }).catch(error => {
    console.error('MSW worker setup failed:', error)
  })

  console.log('%cMock Service Worker activated!', 'color: green; font-weight: bold;')
}

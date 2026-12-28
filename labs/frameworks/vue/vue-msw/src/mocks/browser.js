import { setupWorker } from 'msw/browser'
import { handlers } from './index'

// Create the worker instance
export const worker = setupWorker(...handlers)

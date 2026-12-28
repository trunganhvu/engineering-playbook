import { authHandlers } from './handlers/auth.handler'
import { bookHandlers } from './handlers/book.handler'

export const handlers = [
  ...authHandlers,
  ...bookHandlers,
]

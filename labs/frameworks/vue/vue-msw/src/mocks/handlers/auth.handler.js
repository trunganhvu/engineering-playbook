import { http, HttpResponse } from 'msw'

import users from '../data/auth.json'

export const authHandlers = [
  // Mock login API
  http.post('/api/login', async ({ request }) => {
    const body = await request.json()
    const user = users.find(u => u.username === body.username && u.password === body.password)

    if (user) {
      return HttpResponse.json({ token: user.token, username: user.username })
    } else {
      return HttpResponse.json({ message: 'Invalid credentials' }, { status: 401 })
    }
  })
]

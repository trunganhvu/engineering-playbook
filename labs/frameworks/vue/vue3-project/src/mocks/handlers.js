import { rest } from 'msw'
import { mockUsers } from './mockData/users'
import { mockTasks } from './mockData/tasks'
import { mockArticles } from './mockData/articles'

// Helper to generate random IDs
const generateId = () => Math.floor(Math.random() * 10000).toString()

// In-memory storage for mock data
let users = [...mockUsers]
let tasks = [...mockTasks]
let articles = [...mockArticles]

// Authentication helpers
const findUserByCredentials = (username, password) => {
  return users.find(user => user.username === username && user.password === password)
}

const validateToken = (req) => {
  const authHeader = req.headers.get('Authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }
  
  const token = authHeader.split(' ')[1]
  const user = users.find(u => u.token === token)
  return user || null
}

// API handlers
export const handlers = [
  // Auth endpoints
  rest.post('/api/auth/login', (req, res, ctx) => {
    const { username, password } = req.body
    const user = findUserByCredentials(username, password)
    
    if (!user) {
      return res(
        ctx.status(401),
        ctx.json({ message: 'Invalid username or password' })
      )
    }
    
    return res(
      ctx.status(200),
      ctx.json({
        token: user.token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          name: user.name,
          role: user.role
        }
      })
    )
  }),
  
  // Special login endpoint for u123 user with additional features
  rest.post('/api/auth/login/u123', (req, res, ctx) => {
    const { username, password } = req.body
    
    // Chỉ cho phép đăng nhập với username và password là u123
    if (username !== 'u123' || password !== 'u123') {
      return res(
        ctx.status(401),
        ctx.json({ message: 'Invalid credentials. This endpoint only works with username: u123, password: u123' })
      )
    }
    
    const user = users.find(u => u.username === 'u123')
    
    if (!user) {
      return res(
        ctx.status(500),
        ctx.json({ message: 'User u123 not found in the system' })
      )
    }
    
    // Trả về thêm thông tin và quyền đặc biệt
    return res(
      ctx.status(200),
      ctx.delay(500), // Thêm độ trễ 500ms để mô phỏng network
      ctx.json({
        token: user.token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          name: user.name,
          role: user.role,
          specialAccess: true,
          permissions: ['read', 'write', 'delete'],
          lastLogin: new Date().toISOString()
        },
        message: 'Welcome back, Test User! You have special access.'
      })
    )
  }),
  
  // Get user statistics for u123
  rest.get('/api/users/u123/statistics', (req, res, ctx) => {
    const user = validateToken(req)
    
    if (!user) {
      return res(
        ctx.status(401),
        ctx.json({ message: 'Unauthorized' })
      )
    }
    
    // Chỉ cho phép truy cập nếu là user u123 hoặc admin
    if (user.username !== 'u123' && user.role !== 'admin') {
      return res(
        ctx.status(403),
        ctx.json({ message: 'Access denied. Only u123 user or admin can access this endpoint.' })
      )
    }
    
    // Lấy task của user u123
    const userTasks = tasks.filter(task => task.userId === '4')
    
    // Tính toán thống kê
    const completedTasks = userTasks.filter(task => task.status === 'completed').length
    const pendingTasks = userTasks.filter(task => task.status === 'pending').length
    const inProgressTasks = userTasks.filter(task => task.status === 'in-progress').length
    
    return res(
      ctx.status(200),
      ctx.json({
        userId: '4',
        username: 'u123',
        statistics: {
          totalTasks: userTasks.length,
          completedTasks,
          pendingTasks,
          inProgressTasks,
          completionRate: userTasks.length > 0 ? (completedTasks / userTasks.length * 100).toFixed(1) + '%' : '0%'
        },
        recentActivity: [
          { action: 'Completed task', task: 'Complete JavaScript course', timestamp: '2023-06-14T16:30:00.000Z' },
          { action: 'Created task', task: 'Build a portfolio website', timestamp: '2023-06-16T14:20:00.000Z' },
          { action: 'Updated profile', task: null, timestamp: '2023-06-16T15:45:00.000Z' }
        ]
      })
    )
  }),
  
  rest.get('/api/auth/me', (req, res, ctx) => {
    const user = validateToken(req)
    
    if (!user) {
      return res(
        ctx.status(401),
        ctx.json({ message: 'Unauthorized' })
      )
    }
    
    return res(
      ctx.status(200),
      ctx.json({
        id: user.id,
        username: user.username,
        email: user.email,
        name: user.name,
        role: user.role
      })
    )
  }),
  
  // Task endpoints
  rest.get('/api/tasks', (req, res, ctx) => {
    const user = validateToken(req)
    
    if (!user) {
      return res(
        ctx.status(401),
        ctx.json({ message: 'Unauthorized' })
      )
    }
    
    // Filter tasks by user ID for regular users, return all for admins
    const userTasks = user.role === 'admin' 
      ? tasks 
      : tasks.filter(task => task.userId === user.id)
    
    return res(
      ctx.status(200),
      ctx.json(userTasks)
    )
  }),
  
  rest.post('/api/tasks', (req, res, ctx) => {
    const user = validateToken(req)
    
    if (!user) {
      return res(
        ctx.status(401),
        ctx.json({ message: 'Unauthorized' })
      )
    }
    
    const { title, description } = req.body
    
    if (!title) {
      return res(
        ctx.status(400),
        ctx.json({ message: 'Title is required' })
      )
    }
    
    const newTask = {
      id: generateId(),
      title,
      description: description || '',
      status: 'pending',
      userId: user.id,
      createdAt: new Date().toISOString()
    }
    
    tasks.push(newTask)
    
    return res(
      ctx.status(201),
      ctx.json(newTask)
    )
  }),
  
  rest.put('/api/tasks/:id', (req, res, ctx) => {
    const user = validateToken(req)
    
    if (!user) {
      return res(
        ctx.status(401),
        ctx.json({ message: 'Unauthorized' })
      )
    }
    
    const { id } = req.params
    const taskData = req.body
    
    const taskIndex = tasks.findIndex(task => task.id === id)
    
    if (taskIndex === -1) {
      return res(
        ctx.status(404),
        ctx.json({ message: 'Task not found' })
      )
    }
    
    // Check if user owns the task or is admin
    if (tasks[taskIndex].userId !== user.id && user.role !== 'admin') {
      return res(
        ctx.status(403),
        ctx.json({ message: 'You do not have permission to update this task' })
      )
    }
    
    const updatedTask = {
      ...tasks[taskIndex],
      ...taskData,
      updatedAt: new Date().toISOString()
    }
    
    tasks[taskIndex] = updatedTask
    
    return res(
      ctx.status(200),
      ctx.json(updatedTask)
    )
  }),
  
  rest.delete('/api/tasks/:id', (req, res, ctx) => {
    const user = validateToken(req)
    
    if (!user) {
      return res(
        ctx.status(401),
        ctx.json({ message: 'Unauthorized' })
      )
    }
    
    const { id } = req.params
    const taskIndex = tasks.findIndex(task => task.id === id)
    
    if (taskIndex === -1) {
      return res(
        ctx.status(404),
        ctx.json({ message: 'Task not found' })
      )
    }
    
    // Check if user owns the task or is admin
    if (tasks[taskIndex].userId !== user.id && user.role !== 'admin') {
      return res(
        ctx.status(403),
        ctx.json({ message: 'You do not have permission to delete this task' })
      )
    }
    
    tasks = tasks.filter(task => task.id !== id)
    
    return res(
      ctx.status(200),
      ctx.json({ message: 'Task deleted successfully' })
    )
  }),
  
  // User endpoints
  rest.get('/api/users/profile', (req, res, ctx) => {
    const user = validateToken(req)
    
    if (!user) {
      return res(
        ctx.status(401),
        ctx.json({ message: 'Unauthorized' })
      )
    }
    
    return res(
      ctx.status(200),
      ctx.json({
        id: user.id,
        username: user.username,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt
      })
    )
  }),
  
  rest.get('/api/users', (req, res, ctx) => {
    const user = validateToken(req)
    
    if (!user) {
      return res(
        ctx.status(401),
        ctx.json({ message: 'Unauthorized' })
      )
    }
    
    if (user.role !== 'admin') {
      return res(
        ctx.status(403),
        ctx.json({ message: 'Access denied' })
      )
    }
    
    // Return users without sensitive data
    const safeUsers = users.map(user => ({
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt
    }))
    
    return res(
      ctx.status(200),
      ctx.json(safeUsers)
    )
  }),

  // Article endpoints
  rest.post('/api/article/search', (req, res, ctx) => {
    const { title, link, shortLink, category } = req.body
    
    let filteredArticles = [...articles]
    
    // Apply filters if provided
    if (title) {
      filteredArticles = filteredArticles.filter(article => 
        article.title.toLowerCase().includes(title.toLowerCase())
      )
    }
    
    if (link) {
      filteredArticles = filteredArticles.filter(article => 
        article.link.toLowerCase().includes(link.toLowerCase())
      )
    }
    
    if (shortLink) {
      filteredArticles = filteredArticles.filter(article => 
        article.shortLink.toLowerCase().includes(shortLink.toLowerCase())
      )
    }
    
    if (category) {
      filteredArticles = filteredArticles.filter(article => 
        article.category.toLowerCase() === category.toLowerCase()
      )
    }
    
    return res(
      ctx.status(200),
      ctx.json({
        total: filteredArticles.length,
        items: filteredArticles
      })
    )
  }),
  
  rest.get('/api/article/:shortLink', (req, res, ctx) => {
    const { shortLink } = req.params
    
    const article = articles.find(article => article.shortLink === shortLink)
    
    if (!article) {
      return res(
        ctx.status(404),
        ctx.json({ message: 'Article not found' })
      )
    }
    
    return res(
      ctx.status(200),
      ctx.json(article)
    )
  })
]

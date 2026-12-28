<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useU123Store } from '@/stores/u123'

// UI Components
import Card from 'primevue/card'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Button from 'primevue/button'
import Divider from 'primevue/divider'
import Toast from 'primevue/toast'
import { useToast } from 'primevue/usetoast'
import ProgressSpinner from 'primevue/progressspinner'
import Message from 'primevue/message'

const router = useRouter()
const u123Store = useU123Store()
const toast = useToast()

const username = ref('u123') // Mặc định là u123
const password = ref('u123') // Mặc định là u123
const loading = ref(false)
const showStatistics = ref(false)

// Login function
const login = async () => {
  if (!username.value || !password.value) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Please fill in all fields', life: 3000 })
    return
  }

  try {
    loading.value = true
    const response = await u123Store.login(username.value, password.value)
    toast.add({ 
      severity: 'success', 
      summary: 'Success', 
      detail: response.message || 'Login successful', 
      life: 3000 
    })
    
    // Sau khi đăng nhập thành công, lấy thống kê
    await getStatistics()
    
    // Hiển thị thống kê
    showStatistics.value = true
  } catch (error) {
    toast.add({ 
      severity: 'error', 
      summary: 'Error', 
      detail: error.message || 'Login failed. Remember to use username: u123, password: u123', 
      life: 5000 
    })
  } finally {
    loading.value = false
  }
}

// Get statistics
const getStatistics = async () => {
  if (!u123Store.isLoggedIn) {
    toast.add({ severity: 'warn', summary: 'Warning', detail: 'You need to login first', life: 3000 })
    return
  }

  try {
    loading.value = true
    await u123Store.getStatistics()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.message || 'Failed to get statistics', life: 3000 })
  } finally {
    loading.value = false
  }
}

// Logout function
const logout = () => {
  u123Store.logout()
  showStatistics.value = false
  toast.add({ severity: 'info', summary: 'Info', detail: 'Logged out successfully', life: 3000 })
}

// Go to home page
const goToHome = () => {
  router.push('/')
}
</script>

<template>
  <div class="u123-login-view">
    <Toast />
    
    <div class="u123-container">
      <Card class="u123-card">
        <template #header>
          <div class="u123-header">
            <h1>U123 Special Login</h1>
            <p>This page demonstrates a special API for user u123</p>
          </div>
        </template>
        
        <template #content>
          <Message severity="info" :closable="false">
            <span>Use username: <strong>u123</strong> and password: <strong>u123</strong> to login</span>
          </Message>
          
          <div v-if="!showStatistics" class="p-fluid">
            <div class="field">
              <label for="username">Username</label>
              <InputText 
                id="username" 
                v-model="username" 
                placeholder="Enter username (u123)"
                :disabled="loading"
                @keyup.enter="login"
              />
            </div>
            
            <div class="field">
              <label for="password">Password</label>
              <Password 
                id="password" 
                v-model="password" 
                placeholder="Enter password (u123)"
                :feedback="false"
                toggleMask
                :disabled="loading"
                @keyup.enter="login"
              />
            </div>
            
            <Button 
              label="Login" 
              icon="pi pi-sign-in" 
              :loading="loading" 
              @click="login"
              class="u123-button"
            />
          </div>
          
          <div v-else class="statistics-container">
            <h2>User Statistics</h2>
            
            <div v-if="loading" class="loading-container">
              <ProgressSpinner />
            </div>
            
            <div v-else-if="u123Store.statistics" class="statistics-content">
              <div class="user-info">
                <h3>{{ u123Store.user.name }}</h3>
                <p>Username: {{ u123Store.user.username }}</p>
                <p>Email: {{ u123Store.user.email }}</p>
                <p>Role: {{ u123Store.user.role }}</p>
                <p v-if="u123Store.user.specialAccess" class="special-access">
                  <i class="pi pi-star"></i> Special Access Granted
                </p>
                <p>Permissions: {{ u123Store.user.permissions.join(', ') }}</p>
              </div>
              
              <Divider />
              
              <div class="task-stats">
                <h3>Task Statistics</h3>
                
                <div class="stats-grid">
                  <div class="stat-item">
                    <div class="stat-value">{{ u123Store.statistics.statistics.totalTasks }}</div>
                    <div class="stat-label">Total Tasks</div>
                  </div>
                  
                  <div class="stat-item completed">
                    <div class="stat-value">{{ u123Store.statistics.statistics.completedTasks }}</div>
                    <div class="stat-label">Completed</div>
                  </div>
                  
                  <div class="stat-item pending">
                    <div class="stat-value">{{ u123Store.statistics.statistics.pendingTasks }}</div>
                    <div class="stat-label">Pending</div>
                  </div>
                  
                  <div class="stat-item in-progress">
                    <div class="stat-value">{{ u123Store.statistics.statistics.inProgressTasks }}</div>
                    <div class="stat-label">In Progress</div>
                  </div>
                </div>
                
                <div class="completion-rate">
                  <div class="rate-label">Completion Rate:</div>
                  <div class="rate-value">{{ u123Store.statistics.statistics.completionRate }}</div>
                </div>
              </div>
              
              <Divider />
              
              <div class="recent-activity">
                <h3>Recent Activity</h3>
                
                <ul class="activity-list">
                  <li v-for="(activity, index) in u123Store.statistics.recentActivity" :key="index" class="activity-item">
                    <div class="activity-icon">
                      <i class="pi" :class="{
                        'pi-check-circle': activity.action.includes('Completed'),
                        'pi-plus-circle': activity.action.includes('Created'),
                        'pi-user-edit': activity.action.includes('Updated')
                      }"></i>
                    </div>
                    <div class="activity-details">
                      <div class="activity-action">{{ activity.action }}</div>
                      <div v-if="activity.task" class="activity-task">{{ activity.task }}</div>
                      <div class="activity-time">{{ new Date(activity.timestamp).toLocaleString() }}</div>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
            
            <div v-else class="no-statistics">
              <p>No statistics available. Please try again.</p>
            </div>
            
            <div class="buttons-container">
              <Button 
                label="Logout" 
                icon="pi pi-sign-out" 
                class="p-button-outlined p-button-danger" 
                @click="logout"
              />
              <Button 
                label="Refresh Statistics" 
                icon="pi pi-refresh" 
                class="p-button-outlined" 
                @click="getStatistics"
                :loading="loading"
              />
            </div>
          </div>
        </template>
        
        <template #footer>
          <Button 
            label="Back to Home" 
            icon="pi pi-home" 
            class="p-button-text" 
            @click="goToHome"
          />
        </template>
      </Card>
    </div>
  </div>
</template>

<style scoped>
.u123-login-view {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--surface-ground);
  padding: 2rem;
}

.u123-container {
  width: 100%;
  max-width: 800px;
}

.u123-card {
  border-radius: 1rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.u123-header {
  text-align: center;
  padding: 1rem 0;
}

.u123-header h1 {
  color: var(--primary-color);
  margin-bottom: 0.5rem;
}

.field {
  margin-bottom: 1.5rem;
}

.field label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
}

.u123-button {
  width: 100%;
  margin-top: 1rem;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 2rem;
}

.statistics-container {
  padding: 1rem 0;
}

.statistics-container h2 {
  text-align: center;
  margin-bottom: 1.5rem;
  color: var(--primary-color);
}

.user-info {
  background-color: var(--surface-50);
  padding: 1.5rem;
  border-radius: 8px;
  margin-bottom: 1rem;
}

.user-info h3 {
  margin-top: 0;
  margin-bottom: 1rem;
  color: var(--text-color);
}

.user-info p {
  margin: 0.5rem 0;
  color: var(--text-color-secondary);
}

.special-access {
  color: var(--primary-color) !important;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.task-stats {
  margin: 1.5rem 0;
}

.task-stats h3 {
  margin-bottom: 1rem;
  text-align: center;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.stat-item {
  background-color: var(--surface-100);
  padding: 1rem;
  border-radius: 8px;
  text-align: center;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.stat-label {
  font-size: 0.9rem;
  color: var(--text-color-secondary);
}

.stat-item.completed .stat-value {
  color: #4CAF50;
}

.stat-item.pending .stat-value {
  color: #FF9800;
}

.stat-item.in-progress .stat-value {
  color: #2196F3;
}

.completion-rate {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1rem;
}

.rate-label {
  font-weight: 500;
}

.rate-value {
  font-weight: 700;
  color: var(--primary-color);
}

.recent-activity {
  margin: 1.5rem 0;
}

.recent-activity h3 {
  margin-bottom: 1rem;
  text-align: center;
}

.activity-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.activity-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem;
  border-bottom: 1px solid var(--surface-200);
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-icon {
  background-color: var(--surface-100);
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.activity-icon i {
  color: var(--primary-color);
}

.activity-details {
  flex: 1;
}

.activity-action {
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.activity-task {
  color: var(--text-color-secondary);
  margin-bottom: 0.25rem;
}

.activity-time {
  font-size: 0.85rem;
  color: var(--text-color-secondary);
}

.buttons-container {
  display: flex;
  justify-content: space-between;
  margin-top: 2rem;
}

.no-statistics {
  text-align: center;
  padding: 2rem;
  color: var(--text-color-secondary);
}

/* Responsive Adjustments */
@media (max-width: 768px) {
  .u123-login-view {
    padding: 1rem;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .buttons-container {
    flex-direction: column;
    gap: 1rem;
  }
  
  .buttons-container button {
    width: 100%;
  }
}
</style>

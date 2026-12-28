<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useTaskStore } from '@/stores/task'
import { useArticleStore } from '@/stores/article'

// UI Components
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Card from 'primevue/card'
import ProgressSpinner from 'primevue/progressspinner'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import Toast from 'primevue/toast'
import { useToast } from 'primevue/usetoast'
import Divider from 'primevue/divider'
import Tag from 'primevue/tag'
import Chart from 'primevue/chart'
import Avatar from 'primevue/avatar'
import TabView from 'primevue/tabview'
import TabPanel from 'primevue/tabpanel'
import Menu from 'primevue/menu'

const router = useRouter()
const authStore = useAuthStore()
const taskStore = useTaskStore()
const articleStore = useArticleStore()
const toast = useToast()

const loading = ref({
  tasks: false,
  articles: false
})
const dialogVisible = ref(false)
const newTask = ref({
  title: '',
  description: ''
})
const taskMenuRef = ref()
const selectedTask = ref(null)
const recentArticles = ref([])

// Chart data
const chartData = ref({
  tasks: {
    labels: ['Pending', 'In Progress', 'Completed'],
    datasets: [
      {
        data: [0, 0, 0],
        backgroundColor: ['#FF9800', '#2196F3', '#4CAF50'],
        hoverBackgroundColor: ['#FB8C00', '#1E88E5', '#43A047']
      }
    ]
  }
})

const chartOptions = ref({
  plugins: {
    legend: {
      position: 'bottom'
    }
  }
})

// Computed properties
const user = computed(() => authStore.user)

const taskStatusCount = computed(() => {
  const counts = {
    pending: 0,
    'in-progress': 0,
    completed: 0
  }
  
  taskStore.tasks.forEach(task => {
    if (counts[task.status] !== undefined) {
      counts[task.status]++
    }
  })
  
  return counts
})

const taskMenuItems = ref([
  {
    label: 'Edit',
    icon: 'pi pi-pencil',
    command: () => editTask(selectedTask.value)
  },
  {
    label: 'Complete',
    icon: 'pi pi-check',
    command: () => completeTask(selectedTask.value.id)
  },
  {
    label: 'Delete',
    icon: 'pi pi-trash',
    command: () => deleteTask(selectedTask.value.id)
  }
])

// Format date
const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'short', day: 'numeric' }
  return new Date(dateString).toLocaleDateString(undefined, options)
}

// Get tag severity based on status
const getStatusSeverity = (status) => {
  switch (status) {
    case 'pending': return 'warning'
    case 'in-progress': return 'info'
    case 'completed': return 'success'
    default: return null
  }
}

// Logout function
const logout = async () => {
  await authStore.logout()
  router.push('/login')
}

// Show task menu
const showTaskMenu = (event, task) => {
  selectedTask.value = task
  taskMenuRef.value.toggle(event)
}

// Show add task dialog
const showAddTaskDialog = () => {
  dialogVisible.value = true
  newTask.value = { title: '', description: '' }
}

// Edit task
const editTask = (task) => {
  // Implement edit task functionality
  toast.add({ severity: 'info', summary: 'Info', detail: 'Edit task functionality not implemented yet', life: 3000 })
}

// Add new task
const addTask = async () => {
  if (!newTask.value.title) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Title is required', life: 3000 })
    return
  }

  try {
    loading.value.tasks = true
    await taskStore.addTask(newTask.value)
    dialogVisible.value = false
    toast.add({ severity: 'success', summary: 'Success', detail: 'Task added successfully', life: 3000 })
    
    // Update chart data
    updateChartData()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.message || 'Failed to add task', life: 3000 })
  } finally {
    loading.value.tasks = false
  }
}

// Complete task
const completeTask = async (taskId) => {
  try {
    loading.value.tasks = true
    await taskStore.completeTask(taskId)
    toast.add({ severity: 'success', summary: 'Success', detail: 'Task completed', life: 3000 })
    
    // Update chart data
    updateChartData()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.message || 'Failed to update task', life: 3000 })
  } finally {
    loading.value.tasks = false
  }
}

// Delete task
const deleteTask = async (taskId) => {
  try {
    loading.value.tasks = true
    await taskStore.deleteTask(taskId)
    toast.add({ severity: 'success', summary: 'Success', detail: 'Task deleted', life: 3000 })
    
    // Update chart data
    updateChartData()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.message || 'Failed to delete task', life: 3000 })
  } finally {
    loading.value.tasks = false
  }
}

// View article
const viewArticle = (shortLink) => {
  router.push({ name: 'article', params: { shortLink } })
}

// Update chart data
const updateChartData = () => {
  chartData.value.tasks.datasets[0].data = [
    taskStatusCount.value.pending,
    taskStatusCount.value['in-progress'],
    taskStatusCount.value.completed
  ]
}

// Load data
const loadData = async () => {
  try {
    // Load tasks
    loading.value.tasks = true
    await taskStore.fetchTasks()
    
    // Update chart data
    updateChartData()
    
    // Load recent articles
    loading.value.articles = true
    const articlesResponse = await articleStore.getRecentArticles(5)
    recentArticles.value = articlesResponse.items
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.message || 'Failed to load data', life: 3000 })
  } finally {
    loading.value.tasks = false
    loading.value.articles = false
  }
}

onMounted(loadData)
</script>

<template>
  <div class="dashboard-view">
    <Toast />
    
    <!-- Dashboard Header -->
    <div class="dashboard-header">
      <div class="dashboard-title">
        <h1>Dashboard</h1>
        <p class="dashboard-subtitle">Welcome back, {{ user?.name || 'User' }}</p>
      </div>
      <div class="dashboard-actions">
        <Button label="Logout" icon="pi pi-sign-out" class="p-button-outlined" @click="logout" />
      </div>
    </div>
    
    <!-- Dashboard Overview Cards -->
    <div class="grid">
      <div class="col-12 md:col-6 lg:col-3">
        <Card class="dashboard-card">
          <template #title>
            <div class="card-title">
              <i class="pi pi-check-circle status-icon completed"></i>
              <span>Completed Tasks</span>
            </div>
          </template>
          <template #content>
            <div class="card-content">
              <div class="card-value">{{ taskStatusCount.completed }}</div>
              <div class="card-trend positive">
                <i class="pi pi-arrow-up"></i>
                <span>12% from last week</span>
              </div>
            </div>
          </template>
        </Card>
      </div>
      
      <div class="col-12 md:col-6 lg:col-3">
        <Card class="dashboard-card">
          <template #title>
            <div class="card-title">
              <i class="pi pi-clock status-icon pending"></i>
              <span>Pending Tasks</span>
            </div>
          </template>
          <template #content>
            <div class="card-content">
              <div class="card-value">{{ taskStatusCount.pending }}</div>
              <div class="card-trend negative">
                <i class="pi pi-arrow-down"></i>
                <span>5% from last week</span>
              </div>
            </div>
          </template>
        </Card>
      </div>
      
      <div class="col-12 md:col-6 lg:col-3">
        <Card class="dashboard-card">
          <template #title>
            <div class="card-title">
              <i class="pi pi-sync status-icon in-progress"></i>
              <span>In Progress</span>
            </div>
          </template>
          <template #content>
            <div class="card-content">
              <div class="card-value">{{ taskStatusCount['in-progress'] }}</div>
              <div class="card-trend neutral">
                <i class="pi pi-minus"></i>
                <span>Same as last week</span>
              </div>
            </div>
          </template>
        </Card>
      </div>
      
      <div class="col-12 md:col-6 lg:col-3">
        <Card class="dashboard-card">
          <template #title>
            <div class="card-title">
              <i class="pi pi-book status-icon articles"></i>
              <span>Articles</span>
            </div>
          </template>
          <template #content>
            <div class="card-content">
              <div class="card-value">{{ recentArticles.length }}</div>
              <div class="card-trend positive">
                <i class="pi pi-arrow-up"></i>
                <span>3 new this week</span>
              </div>
            </div>
          </template>
        </Card>
      </div>
    </div>
    
    <!-- Main Dashboard Content -->
    <div class="grid">
      <!-- Task Management Section -->
      <div class="col-12 lg:col-8">
        <Card class="dashboard-card">
          <template #title>
            <div class="card-header">
              <h2>Task Management</h2>
              <Button label="Add Task" icon="pi pi-plus" @click="showAddTaskDialog" />
            </div>
          </template>
          <template #content>
            <TabView>
              <TabPanel header="All Tasks">
                <div v-if="loading.tasks" class="loading-container">
                  <ProgressSpinner />
                </div>
                <DataTable 
                  v-else 
                  :value="taskStore.tasks" 
                  stripedRows 
                  paginator 
                  :rows="5" 
                  :rowsPerPageOptions="[5, 10, 20]"
                  responsiveLayout="scroll"
                  class="task-table"
                >
                  <Column field="title" header="Title"></Column>
                  <Column field="description" header="Description">
                    <template #body="slotProps">
                      <span>{{ slotProps.data.description.substring(0, 50) }}{{ slotProps.data.description.length > 50 ? '...' : '' }}</span>
                    </template>
                  </Column>
                  <Column field="status" header="Status">
                    <template #body="slotProps">
                      <Tag :value="slotProps.data.status" :severity="getStatusSeverity(slotProps.data.status)" />
                    </template>
                  </Column>
                  <Column header="Actions" style="width: 100px">
                    <template #body="slotProps">
                      <Button 
                        icon="pi pi-ellipsis-v" 
                        class="p-button-text p-button-rounded" 
                        @click="showTaskMenu($event, slotProps.data)" 
                      />
                    </template>
                  </Column>
                </DataTable>
              </TabPanel>
              <TabPanel header="Pending">
                <DataTable 
                  :value="taskStore.tasks.filter(t => t.status === 'pending')" 
                  stripedRows 
                  paginator 
                  :rows="5"
                  responsiveLayout="scroll"
                  class="task-table"
                >
                  <Column field="title" header="Title"></Column>
                  <Column field="description" header="Description">
                    <template #body="slotProps">
                      <span>{{ slotProps.data.description.substring(0, 50) }}{{ slotProps.data.description.length > 50 ? '...' : '' }}</span>
                    </template>
                  </Column>
                  <Column header="Actions" style="width: 100px">
                    <template #body="slotProps">
                      <Button 
                        icon="pi pi-ellipsis-v" 
                        class="p-button-text p-button-rounded" 
                        @click="showTaskMenu($event, slotProps.data)" 
                      />
                    </template>
                  </Column>
                </DataTable>
              </TabPanel>
              <TabPanel header="In Progress">
                <DataTable 
                  :value="taskStore.tasks.filter(t => t.status === 'in-progress')" 
                  stripedRows 
                  paginator 
                  :rows="5"
                  responsiveLayout="scroll"
                  class="task-table"
                >
                  <Column field="title" header="Title"></Column>
                  <Column field="description" header="Description">
                    <template #body="slotProps">
                      <span>{{ slotProps.data.description.substring(0, 50) }}{{ slotProps.data.description.length > 50 ? '...' : '' }}</span>
                    </template>
                  </Column>
                  <Column header="Actions" style="width: 100px">
                    <template #body="slotProps">
                      <Button 
                        icon="pi pi-ellipsis-v" 
                        class="p-button-text p-button-rounded" 
                        @click="showTaskMenu($event, slotProps.data)" 
                      />
                    </template>
                  </Column>
                </DataTable>
              </TabPanel>
              <TabPanel header="Completed">
                <DataTable 
                  :value="taskStore.tasks.filter(t => t.status === 'completed')" 
                  stripedRows 
                  paginator 
                  :rows="5"
                  responsiveLayout="scroll"
                  class="task-table"
                >
                  <Column field="title" header="Title"></Column>
                  <Column field="description" header="Description">
                    <template #body="slotProps">
                      <span>{{ slotProps.data.description.substring(0, 50) }}{{ slotProps.data.description.length > 50 ? '...' : '' }}</span>
                    </template>
                  </Column>
                  <Column field="updatedAt" header="Completed On">
                    <template #body="slotProps">
                      <span>{{ formatDate(slotProps.data.updatedAt || slotProps.data.createdAt) }}</span>
                    </template>
                  </Column>
                </DataTable>
              </TabPanel>
            </TabView>
          </template>
        </Card>
      </div>
      
      <!-- Task Analytics Section -->
      <div class="col-12 lg:col-4">
        <Card class="dashboard-card">
          <template #title>
            <h2>Task Analytics</h2>
          </template>
          <template #content>
            <div class="chart-container">
              <Chart type="pie" :data="chartData.tasks" :options="chartOptions" />
            </div>
            <div class="chart-legend">
              <div class="legend-item">
                <div class="legend-color pending"></div>
                <div class="legend-label">Pending</div>
                <div class="legend-value">{{ taskStatusCount.pending }}</div>
              </div>
              <div class="legend-item">
                <div class="legend-color in-progress"></div>
                <div class="legend-label">In Progress</div>
                <div class="legend-value">{{ taskStatusCount['in-progress'] }}</div>
              </div>
              <div class="legend-item">
                <div class="legend-color completed"></div>
                <div class="legend-label">Completed</div>
                <div class="legend-value">{{ taskStatusCount.completed }}</div>
              </div>
            </div>
          </template>
        </Card>
      </div>
      
      <!-- Recent Articles Section -->
      <div class="col-12">
        <Card class="dashboard-card">
          <template #title>
            <div class="card-header">
              <h2>Recent Articles</h2>
              <Button label="View All" icon="pi pi-external-link" class="p-button-text" @click="router.push('/articles')" />
            </div>
          </template>
          <template #content>
            <div v-if="loading.articles" class="loading-container">
              <ProgressSpinner />
            </div>
            <div v-else class="recent-articles">
              <div v-for="article in recentArticles" :key="article.id" class="article-item" @click="viewArticle(article.shortLink)">
                <div class="article-content">
                  <Tag :value="article.category" :severity="article.category === 'frontend' ? 'success' : article.category === 'backend' ? 'info' : article.category === 'css' ? 'warning' : 'help'" />
                  <h3 class="article-title">{{ article.title }}</h3>
                  <p class="article-excerpt">{{ article.content.substring(0, 100) }}...</p>
                </div>
                <div class="article-meta">
                  <div class="article-author">
                    <Avatar icon="pi pi-user" shape="circle" size="small" />
                    <span>{{ article.author }}</span>
                  </div>
                  <div class="article-date">{{ formatDate(article.createdAt) }}</div>
                </div>
              </div>
            </div>
          </template>
        </Card>
      </div>
    </div>
    
    <!-- Task Menu -->
    <Menu ref="taskMenuRef" :model="taskMenuItems" popup />
    
    <!-- Add Task Dialog -->
    <Dialog v-model:visible="dialogVisible" header="Add New Task" modal style="width: 450px">
      <div class="p-fluid">
        <div class="field">
          <label for="title">Title</label>
          <InputText id="title" v-model="newTask.title" autofocus />
        </div>
        <div class="field">
          <label for="description">Description</label>
          <Textarea id="description" v-model="newTask.description" rows="5" />
        </div>
      </div>
      <template #footer>
        <Button label="Cancel" icon="pi pi-times" class="p-button-text" @click="dialogVisible = false" />
        <Button label="Save" icon="pi pi-check" @click="addTask" :loading="loading.tasks" />
      </template>
    </Dialog>
  </div>
</template>

<style scoped>
.dashboard-view {
  width: 100%;
}

/* Dashboard Header */
.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.dashboard-title h1 {
  font-size: 2rem;
  margin: 0 0 0.5rem 0;
}

.dashboard-subtitle {
  color: var(--text-color-secondary);
  margin: 0;
}

/* Dashboard Cards */
.dashboard-card {
  height: 100%;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  border-radius: 8px;
  margin-bottom: 1.5rem;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.status-icon {
  font-size: 1.5rem;
}

.status-icon.completed {
  color: #4CAF50;
}

.status-icon.pending {
  color: #FF9800;
}

.status-icon.in-progress {
  color: #2196F3;
}

.status-icon.articles {
  color: #9C27B0;
}

.card-content {
  padding: 1rem 0;
}

.card-value {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.card-trend {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
}

.card-trend.positive {
  color: #4CAF50;
}

.card-trend.negative {
  color: #F44336;
}

.card-trend.neutral {
  color: var(--text-color-secondary);
}

/* Loading Container */
.loading-container {
  display: flex;
  justify-content: center;
  padding: 2rem;
}

/* Task Table */
.task-table {
  margin-top: 1rem;
}

/* Chart Container */
.chart-container {
  height: 250px;
  margin-bottom: 1.5rem;
}

.chart-legend {
  display: flex;
  justify-content: space-around;
  margin-top: 1rem;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.legend-color.pending {
  background-color: #FF9800;
}

.legend-color.in-progress {
  background-color: #2196F3;
}

.legend-color.completed {
  background-color: #4CAF50;
}

.legend-label {
  font-size: 0.9rem;
  color: var(--text-color-secondary);
}

.legend-value {
  font-weight: 700;
}

/* Recent Articles */
.recent-articles {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.article-item {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem;
  border-radius: 8px;
  background-color: var(--surface-50);
  cursor: pointer;
  transition: transform 0.2s, background-color 0.2s;
}

.article-item:hover {
  transform: translateY(-2px);
  background-color: var(--surface-100);
}

.article-title {
  font-size: 1.1rem;
  margin: 0.5rem 0;
}

.article-excerpt {
  color: var(--text-color-secondary);
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.5;
}

.article-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.article-author {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
}

.article-date {
  font-size: 0.85rem;
  color: var(--text-color-secondary);
}

/* Responsive Adjustments */
@media (max-width: 768px) {
  .dashboard-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .card-value {
    font-size: 2rem;
  }
  
  .chart-legend {
    flex-direction: column;
    gap: 0.75rem;
  }
}
</style>

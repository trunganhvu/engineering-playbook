<template>
  <AppLayout>
    <div class="flex flex-col gap-8">
      <div>
        <h1 class="text-gray-800 mb-2">Dashboard</h1>
        <p class="text-gray-600 m-0">Welcome back, {{ currentUser?.username }}!</p>
      </div>

      <div class="grid gap-8">
        <!-- Statistics Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card class="border-none shadow-medium">
            <template #content>
              <div class="flex items-center gap-4">
                <div class="w-15 h-15 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-2xl text-white">
                  <i class="pi pi-users"></i>
                </div>
                <div>
                  <h3 class="text-3xl font-bold m-0 text-gray-800">{{ stats.totalUsers }}</h3>
                  <p class="m-0 text-gray-600 text-sm">Total Users</p>
                </div>
              </div>
            </template>
          </Card>

          <Card class="border-none shadow-medium">
            <template #content>
              <div class="flex items-center gap-4">
                <div class="w-15 h-15 rounded-xl bg-gradient-to-br from-pink-500 to-red-500 flex items-center justify-center text-2xl text-white">
                  <i class="pi pi-tasks"></i>
                </div>
                <div>
                  <h3 class="text-3xl font-bold m-0 text-gray-800">{{ stats.totalTasks }}</h3>
                  <p class="m-0 text-gray-600 text-sm">Total Tasks</p>
                </div>
              </div>
            </template>
          </Card>

          <Card class="border-none shadow-medium">
            <template #content>
              <div class="flex items-center gap-4">
                <div class="w-15 h-15 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-2xl text-white">
                  <i class="pi pi-clock"></i>
                </div>
                <div>
                  <h3 class="text-3xl font-bold m-0 text-gray-800">{{ stats.pendingTasks }}</h3>
                  <p class="m-0 text-gray-600 text-sm">Pending Tasks</p>
                </div>
              </div>
            </template>
          </Card>

          <Card class="border-none shadow-medium">
            <template #content>
              <div class="flex items-center gap-4">
                <div class="w-15 h-15 rounded-xl bg-gradient-to-br from-green-500 to-teal-400 flex items-center justify-center text-2xl text-white">
                  <i class="pi pi-check-circle"></i>
                </div>
                <div>
                  <h3 class="text-3xl font-bold m-0 text-gray-800">{{ stats.completedTasks }}</h3>
                  <p class="m-0 text-gray-600 text-sm">Completed Tasks</p>
                </div>
              </div>
            </template>
          </Card>
        </div>

        <!-- Recent Activities -->
        <div class="max-w-2xl">
          <Card>
            <template #title>
              <h2 class="text-xl font-semibold text-gray-800">Recent Activities</h2>
            </template>
            <template #content>
              <div class="flex flex-col gap-4">
                <div v-for="activity in recentActivities" :key="activity.id" class="flex items-start gap-4 p-4 rounded-lg bg-secondary-50">
                  <div class="w-10 h-10 rounded-lg bg-primary-600 text-white flex items-center justify-center flex-shrink-0">
                    <i :class="activity.icon"></i>
                  </div>
                  <div class="flex-1">
                    <p class="m-0 mb-1 text-gray-800 font-medium">{{ activity.description }}</p>
                    <span class="text-gray-600 text-sm">{{ formatTime(activity.timestamp) }}</span>
                  </div>
                </div>
              </div>
            </template>
          </Card>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useAuthStore } from '../stores/auth'
import AppLayout from '../components/layout/AppLayout.vue'
import Card from 'primevue/card'

const authStore = useAuthStore()
const currentUser = computed(() => authStore.currentUser)

const stats = ref({
  totalUsers: 0,
  totalTasks: 0,
  pendingTasks: 0,
  completedTasks: 0
})

const recentActivities = ref([
  {
    id: 1,
    description: 'New user registered: John Doe',
    icon: 'pi pi-user-plus',
    timestamp: new Date(Date.now() - 1000 * 60 * 30) // 30 minutes ago
  },
  {
    id: 2,
    description: 'Task "Update documentation" completed',
    icon: 'pi pi-check',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2) // 2 hours ago
  },
  {
    id: 3,
    description: 'Role permissions updated for Admin role',
    icon: 'pi pi-shield',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4) // 4 hours ago
  }
])

const formatTime = (timestamp) => {
  const now = new Date()
  const diff = now - timestamp
  const minutes = Math.floor(diff / (1000 * 60))
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`
  return 'Just now'
}

onMounted(async () => {
  // Load dashboard statistics
  // This would typically call API endpoints
  stats.value = {
    totalUsers: 125,
    totalTasks: 89,
    pendingTasks: 23,
    completedTasks: 66
  }
})
</script> 
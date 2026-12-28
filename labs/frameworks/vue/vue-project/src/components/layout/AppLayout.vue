<template>
  <div class="flex flex-col h-screen">
    <!-- Global Navigation Bar -->
    <header class="bg-gradient-to-r from-primary-600 to-primary-700 text-white px-8 shadow-soft z-50">
      <div class="flex justify-between items-center h-15">
        <div class="flex items-center">
          <h1 class="text-2xl font-semibold m-0">Enterprise Portal</h1>
        </div>
        <div class="flex items-center gap-4">
          <div class="flex flex-col items-end">
            <span class="font-medium text-sm">{{ currentUser?.username }}</span>
            <span class="text-xs opacity-80">{{ currentUser?.role }}</span>
          </div>
          <Button 
            icon="pi pi-sign-out" 
            @click="logout" 
            class="p-button-text p-button-danger"
            label="Logout"
          />
        </div>
      </div>
    </header>

    <div class="flex flex-1 overflow-hidden">
      <!-- Left Navigation Sidebar -->
      <aside class="w-64 bg-gradient-to-br from-secondary-800 to-secondary-700 text-white overflow-y-auto">
        <nav class="py-4">
          <ul class="list-none p-0 m-0">
            <li v-for="menu in userMenus" :key="menu.id" class="my-1">
              <router-link 
                :to="menu.path" 
                class="flex items-center px-6 py-3 text-white no-underline transition-all duration-300 border-l-3 border-transparent hover:bg-white/10 hover:border-l-primary-600"
                :class="{ 'bg-white/15 border-l-primary-600': $route.path === menu.path }"
              >
                <i :class="menu.icon" class="mr-3 text-lg"></i>
                <span class="font-medium">{{ menu.label }}</span>
              </router-link>
            </li>
          </ul>
        </nav>
      </aside>

      <!-- Main Content Area -->
      <main class="flex-1 p-8 bg-secondary-50 overflow-y-auto">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { useUserStore } from '../../stores/user'
import Button from 'primevue/button'

const router = useRouter()
const authStore = useAuthStore()
const userStore = useUserStore()

const currentUser = computed(() => authStore.currentUser)

// Dynamic menu based on user role
const userMenus = computed(() => {
  const baseMenus = [
    { id: 1, label: 'Dashboard', path: '/', icon: 'pi pi-home' }
  ]

  if (currentUser.value?.role === 'admin') {
    return [
      ...baseMenus,
      { id: 2, label: 'User Management', path: '/users', icon: 'pi pi-users' },
      { id: 3, label: 'Task Management', path: '/tasks', icon: 'pi pi-tasks' },
      { id: 4, label: 'Role Management', path: '/roles', icon: 'pi pi-shield' },
      { id: 5, label: 'Menu Management', path: '/menus', icon: 'pi pi-bars' }
    ]
  } else if (currentUser.value?.role === 'lead') {
    return [
      ...baseMenus,
      { id: 2, label: 'User Management', path: '/users', icon: 'pi pi-users' },
      { id: 3, label: 'Task Management', path: '/tasks', icon: 'pi pi-tasks' }
    ]
  }

  return baseMenus
})

const logout = () => {
  authStore.logout()
  router.push('/login')
}

onMounted(async () => {
  await userStore.loadMenus()
})
</script> 
<template>
  <div class="navbar">
    <Menubar :model="items">
      <template #start>
        <div class="logo">Vue MSW App</div>
      </template>
      <template #end>
        <div v-if="isAuthenticated" class="user-info">
          <span>Welcome, {{ username }}</span>
          <Button label="Logout" icon="pi pi-sign-out" class="p-button-text" @click="logout" />
        </div>
        <div v-else>
          <Button label="Login" icon="pi pi-sign-in" class="p-button-text" @click="navigateToLogin" />
        </div>
      </template>
    </Menubar>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import Menubar from 'primevue/menubar'
import Button from 'primevue/button'

const router = useRouter()
const authStore = useAuthStore()

const isAuthenticated = computed(() => authStore.isAuthenticated)
const username = computed(() => authStore.username)

const items = [
  {
    label: 'Home',
    icon: 'pi pi-home',
    command: () => router.push('/')
  },
  {
    label: 'About',
    icon: 'pi pi-info-circle',
    command: () => router.push('/about')
  }
]

const logout = () => {
  authStore.logout()
}

const navigateToLogin = () => {
  router.push('/login')
}
</script>

<style scoped>
.navbar {
  margin-bottom: 1rem;
}

.logo {
  font-size: 1.5rem;
  font-weight: bold;
  color: var(--primary-color, #3B82F6);
  margin-right: 1rem;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}
</style>

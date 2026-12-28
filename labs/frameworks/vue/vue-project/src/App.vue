<script setup>
import { onMounted } from 'vue'
import { useAuthStore } from './stores/auth'
import { useUserStore } from './stores/user'

const authStore = useAuthStore()
const userStore = useUserStore()

onMounted(async () => {
  // Initialize stores and check authentication status
  await authStore.initialize()
  if (authStore.isAuthenticated) {
    await userStore.loadCurrentUser()
  }
})
</script>

<template>
  <div id="app">
    <router-view />
  </div>
</template>

<style>
#app {
  height: 100vh;
}
</style>

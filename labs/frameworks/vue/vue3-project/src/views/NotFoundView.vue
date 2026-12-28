<script setup>
import { useRouter } from 'vue-router'
import Button from 'primevue/button'

const router = useRouter()

const goHome = () => {
  router.push('/')
}
</script>

<template>
  <div class="not-found-container">
    <div class="not-found-content">
      <h1>404</h1>
      <h2>Page Not Found</h2>
      <p>The page you are looking for doesn't exist or has been moved.</p>
      <Button label="Go Home" icon="pi pi-home" @click="goHome" />
    </div>
  </div>
</template>

<style scoped>
.not-found-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  text-align: center;
  padding: 2rem;
}

.not-found-content h1 {
  font-size: 6rem;
  margin: 0;
  color: var(--primary-color);
}

.not-found-content h2 {
  font-size: 2rem;
  margin-top: 0;
  margin-bottom: 1rem;
}

.not-found-content p {
  margin-bottom: 2rem;
  color: var(--text-color-secondary);
}
</style>

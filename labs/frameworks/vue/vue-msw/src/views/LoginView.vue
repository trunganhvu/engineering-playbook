<template>
  <div class="login-container">
    <div class="login-card">
      <h2>Login</h2>
      <form @submit.prevent="login">
        <div class="p-field">
          <label for="username">Username</label>
          <InputText id="username" v-model="username" class="p-inputtext-lg" :class="{ 'p-invalid': submitted && !username }" />
          <small v-if="submitted && !username" class="p-error">Username is required</small>
        </div>
        <div class="p-field">
          <label for="password">Password</label>
          <Password id="password" v-model="password" toggleMask :feedback="false" class="p-inputtext-lg" :class="{ 'p-invalid': submitted && !password }" />
          <small v-if="submitted && !password" class="p-error">Password is required</small>
        </div>
        <div class="p-field-checkbox">
          <Checkbox id="remember" v-model="remember" :binary="true" />
          <label for="remember">Remember me</label>
        </div>
        <div class="p-field">
          <Button type="submit" label="Login" class="p-button-primary" :loading="loading" />
        </div>
        <div v-if="errorMessage" class="p-field">
          <Message severity="error">{{ errorMessage }}</Message>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Checkbox from 'primevue/checkbox'
import Button from 'primevue/button'
import Message from 'primevue/message'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const username = ref('')
const password = ref('')
const remember = ref(false)
const submitted = ref(false)

const loading = computed(() => authStore.loading)
const errorMessage = computed(() => authStore.error)

const login = async () => {
  submitted.value = true
  
  if (!username.value || !password.value) {
    return
  }
  
  const success = await authStore.login({
    username: username.value,
    password: password.value
  })
  
  if (success) {
    router.push('/')
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f5f5f5;
}

.login-card {
  width: 100%;
  max-width: 400px;
  padding: 2rem;
  border-radius: 10px;
  background-color: white;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

h2 {
  text-align: center;
  margin-bottom: 2rem;
  color: var(--primary-color, #3B82F6);
}

.p-field {
  margin-bottom: 1.5rem;
}

.p-field label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
}

.p-field-checkbox {
  display: flex;
  align-items: center;
  margin-bottom: 1.5rem;
}

.p-field-checkbox label {
  margin-left: 0.5rem;
  margin-bottom: 0;
}

:deep(.p-inputtext),
:deep(.p-password),
:deep(.p-password-input) {
  width: 100%;
}

:deep(.p-button) {
  width: 100%;
}
</style>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-600 to-primary-700 p-4">
    <div class="bg-white rounded-xl shadow-large p-10 w-full max-w-md">
      <div class="text-center mb-8">
        <h1 class="text-gray-800 mb-2 text-2xl font-bold">Enterprise Portal</h1>
        <p class="text-gray-600 m-0">Sign in to your account</p>
      </div>

      <form @submit.prevent="handleLogin" class="flex flex-col gap-6">
        <div class="flex flex-col gap-2">
          <label for="username" class="font-medium text-gray-800">Username</label>
          <InputText
            id="username"
            v-model="credentials.username"
            placeholder="Enter your username"
            :class="{ 'p-invalid': errors.username }"
            class="w-full"
            required
          />
          <small v-if="errors.username" class="p-error text-red-500 text-sm">{{ errors.username }}</small>
        </div>

        <div class="flex flex-col gap-2">
          <label for="password" class="font-medium text-gray-800">Password</label>
          <Password
            id="password"
            v-model="credentials.password"
            placeholder="Enter your password"
            :feedback="false"
            :class="{ 'p-invalid': errors.password }"
            class="w-full"
            required
          />
          <small v-if="errors.password" class="p-error text-red-500 text-sm">{{ errors.password }}</small>
        </div>

        <Button
          type="submit"
          label="Sign In"
          icon="pi pi-sign-in"
          :loading="loading"
          class="mt-4"
        />

        <div class="text-center relative my-6">
          <div class="absolute top-1/2 left-0 right-0 h-px bg-secondary-200"></div>
          <span class="bg-white px-4 text-secondary-500 text-sm">or</span>
        </div>

        <Button
          type="button"
          label="Sign in with Microsoft"
          icon="pi pi-microsoft"
          @click="loginWithMicrosoft"
          class="border-primary-600 text-primary-600"
          outlined
        />
      </form>

      <div v-if="errorMessage" class="mt-4">
        <Message severity="error" :closable="false">
          {{ errorMessage }}
        </Message>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Button from 'primevue/button'
import Message from 'primevue/message'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(false)
const errorMessage = ref('')
const credentials = reactive({
  username: '',
  password: ''
})

const errors = reactive({
  username: '',
  password: ''
})

const validateForm = () => {
  errors.username = ''
  errors.password = ''
  
  if (!credentials.username.trim()) {
    errors.username = 'Username is required'
  }
  
  if (!credentials.password) {
    errors.password = 'Password is required'
  }
  
  return !errors.username && !errors.password
}

const handleLogin = async () => {
  if (!validateForm()) return
  
  loading.value = true
  errorMessage.value = ''
  
  try {
    const result = await authStore.login(credentials)
    if (result.success) {
      router.push('/')
    } else {
      errorMessage.value = result.error
    }
  } catch (error) {
    errorMessage.value = 'An unexpected error occurred'
  } finally {
    loading.value = false
  }
}

const loginWithMicrosoft = () => {
  // Implement Microsoft OAuth login
  // This would typically redirect to Microsoft's OAuth endpoint
  console.log('Microsoft login not implemented yet')
}
</script> 
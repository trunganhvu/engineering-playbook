<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

// UI Components
import Card from 'primevue/card'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Button from 'primevue/button'
import Divider from 'primevue/divider'
import Toast from 'primevue/toast'
import { useToast } from 'primevue/usetoast'
import Checkbox from 'primevue/checkbox'

const router = useRouter()
const authStore = useAuthStore()
const toast = useToast()

const username = ref('')
const password = ref('')
const rememberMe = ref(false)
const loading = ref(false)

// Login function
const login = async () => {
  if (!username.value || !password.value) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Please fill in all fields', life: 3000 })
    return
  }

  try {
    loading.value = true
    await authStore.login(username.value, password.value)
    router.push('/dashboard')
    toast.add({ severity: 'success', summary: 'Success', detail: 'Login successful', life: 3000 })
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.message || 'Login failed', life: 3000 })
  } finally {
    loading.value = false
  }
}

// Go to home page
const goToHome = () => {
  router.push('/')
}
</script>

<template>
  <div class="login-view">
    <Toast />
    
    <div class="login-container">
      <div class="login-content">
        <div class="login-header">
          <div class="logo" @click="goToHome">
            <span class="logo-text">TechNews</span>
          </div>
          <h1 class="login-title">Welcome Back</h1>
          <p class="login-subtitle">Sign in to access your account</p>
        </div>
        
        <Card class="login-card">
          <template #content>
            <div class="p-fluid">
              <div class="field">
                <label for="username">Username</label>
                <div class="p-input-icon-left">
                  <i class="pi pi-user"></i>
                  <InputText 
                    id="username" 
                    v-model="username" 
                    placeholder="Enter your username" 
                    :class="{'p-invalid': !username && loading}"
                    @keyup.enter="login"
                  />
                </div>
              </div>
              
              <div class="field">
                <label for="password">Password</label>
                <div class="p-input-icon-left">
                  <i class="pi pi-lock"></i>
                  <Password 
                    id="password" 
                    v-model="password" 
                    placeholder="Enter your password" 
                    :feedback="false"
                    toggleMask 
                    :class="{'p-invalid': !password && loading}"
                    @keyup.enter="login"
                  />
                </div>
              </div>
              
              <div class="field-checkbox">
                <Checkbox id="remember" v-model="rememberMe" :binary="true" />
                <label for="remember">Remember me</label>
              </div>
              
              <Button 
                label="Sign In" 
                icon="pi pi-sign-in" 
                :loading="loading" 
                @click="login" 
                class="login-button"
              />
              
              <div class="forgot-password">
                <a href="#" @click.prevent>Forgot password?</a>
              </div>
            </div>
          </template>
        </Card>
        
        <div class="login-footer">
          <p>Don't have an account? <a href="#" @click.prevent>Sign up</a></p>
          <p><a href="#" @click.prevent="goToHome">Back to home</a></p>
        </div>
      </div>
      
      <div class="login-image">
        <div class="image-overlay">
          <div class="overlay-content">
            <h2>Stay Updated with Tech News</h2>
            <p>Get the latest technology news, tutorials, and insights delivered to your inbox.</p>
            <Button label="Learn More" icon="pi pi-arrow-right" class="p-button-outlined p-button-secondary" @click="goToHome" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-view {
  min-height: 100vh;
  display: flex;
  background-color: var(--surface-ground);
}

.login-container {
  display: flex;
  width: 100%;
  min-height: 100vh;
}

.login-content {
  flex: 1;
  padding: 3rem; /* Tăng padding */
  display: flex;
  flex-direction: column;
  justify-content: center;
  max-width: 600px; /* Tăng chiều rộng tối đa */
  margin: 0 auto;
}

.login-header {
  text-align: center;
  margin-bottom: 3rem; /* Tăng margin dưới */
}

.logo {
  cursor: pointer;
  display: flex;
  justify-content: center;
  margin-bottom: 2rem; /* Tăng margin dưới */
}

.logo-text {
  font-size: 2.2rem; /* Tăng kích thước font */
  font-weight: 700;
  color: var(--primary-color);
  letter-spacing: -0.5px;
}

.login-title {
  font-size: 2.5rem; /* Tăng kích thước font */
  font-weight: 700;
  margin-bottom: 1rem; /* Tăng margin dưới */
  color: var(--text-color);
}

.login-subtitle {
  color: var(--text-color-secondary);
  font-size: 1.2rem; /* Tăng kích thước font */
  margin-bottom: 1rem; /* Thêm margin dưới */
}

.login-card {
  margin-bottom: 3rem; /* Tăng margin dưới */
  border-radius: 1.25rem; /* Tăng bo góc */
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.1); /* Tăng đổ bóng */
  padding: 1rem; /* Thêm padding */
}

.field {
  margin-bottom: 2rem; /* Tăng margin dưới */
}

.field label {
  display: block;
  margin-bottom: 0.75rem; /* Tăng margin dưới */
  font-weight: 500;
  font-size: 1.05rem; /* Tăng kích thước font */
}

.field-checkbox {
  display: flex;
  align-items: center;
  margin-bottom: 2rem; /* Tăng margin dưới */
  padding: 0.5rem 0; /* Thêm padding dọc */
}

.field-checkbox label {
  margin-left: 0.75rem; /* Tăng margin trái */
  margin-bottom: 0;
  cursor: pointer;
}

.login-button {
  width: 100%;
  padding: 1.25rem; /* Tăng padding */
  font-size: 1.1rem; /* Tăng kích thước font */
}

.forgot-password {
  text-align: center;
  margin-top: 1.5rem; /* Tăng margin trên */
}

.forgot-password a {
  color: var(--primary-color);
  text-decoration: none;
  font-size: 1rem; /* Tăng kích thước font */
  padding: 0.5rem; /* Thêm padding */
  display: inline-block; /* Để padding có hiệu lực */
}

.login-footer {
  text-align: center;
  margin-top: 1rem; /* Thêm margin trên */
}

.login-footer p {
  margin-bottom: 1rem; /* Tăng margin dưới */
  color: var(--text-color-secondary);
  font-size: 1.05rem; /* Tăng kích thước font */
}

.login-footer a {
  color: var(--primary-color);
  text-decoration: none;
  font-weight: 500;
  padding: 0.5rem; /* Thêm padding */
  display: inline-block; /* Để padding có hiệu lực */
}

.login-image {
  flex: 1;
  background-image: url('https://images.unsplash.com/photo-1581090700227-1e37b190418e?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80');
  background-size: cover;
  background-position: center;
  position: relative;
  display: none;
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(33, 150, 243, 0.8) 0%, rgba(33, 65, 243, 0.9) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem; /* Tăng padding */
}

.overlay-content {
  color: white;
  text-align: center;
  max-width: 550px; /* Tăng chiều rộng tối đa */
}

.overlay-content h2 {
  font-size: 3rem; /* Tăng kích thước font */
  margin-bottom: 1.5rem; /* Tăng margin dưới */
  line-height: 1.2; /* Thêm line-height */
}

.overlay-content p {
  font-size: 1.25rem; /* Tăng kích thước font */
  margin-bottom: 2.5rem; /* Tăng margin dưới */
  opacity: 0.9;
  line-height: 1.6; /* Thêm line-height */
}

.overlay-content .p-button {
  padding: 1rem 1.5rem; /* Tăng padding */
  font-size: 1.1rem; /* Tăng kích thước font */
}

/* Responsive Adjustments */
@media (min-width: 992px) {
  .login-image {
    display: block;
  }
  
  .login-content {
    padding: 4rem; /* Tăng padding cho desktop */
  }
}

@media (max-width: 768px) {
  .login-content {
    padding: 2rem; /* Giảm padding cho mobile */
  }
  
  .login-title {
    font-size: 2rem; /* Giảm kích thước font cho mobile */
  }
  
  .login-subtitle {
    font-size: 1.1rem; /* Giảm kích thước font cho mobile */
  }
  
  .login-card {
    padding: 0.75rem; /* Giảm padding cho mobile */
  }
  
  .field {
    margin-bottom: 1.5rem; /* Giảm margin cho mobile */
  }
}
</style>

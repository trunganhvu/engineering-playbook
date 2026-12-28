<template>
  <div class="login-container">
    <div class="login-card-container">
      <Card class="login-card">
        <template #content>
          <form @submit.prevent="getToken" class="login-form p-fluid">
            <h2 class="login-title">Login</h2>
            
            <div class="field">
              <label for="username">Username</label>
              <span class="p-input-icon-left">
                <i class="pi pi-user" />
                <InputText 
                  id="username"
                  v-model="loginForm.email" 
                  type="text" 
                  placeholder="Enter your username"
                  autocomplete="off"
                  :class="{'p-invalid': messageError}"
                />
              </span>
            </div>
            
            <div class="field">
              <label for="password">Password</label>
              <span class="p-input-icon-left">
                <i class="pi pi-lock" />
                <Password 
                  id="password"
                  v-model="loginForm.password" 
                  placeholder="Enter your password"
                  toggleMask
                  :feedback="false"
                  :class="{'p-invalid': messageError}"
                  inputClass="w-full"
                />
              </span>
            </div>
            
            <div v-if="messageError" class="field">
              <Message severity="error">{{ messageError }}</Message>
            </div>
            
            <div class="field-checkbox">
              <Checkbox id="remember" v-model="rememberMe" :binary="true" />
              <label for="remember">Remember me</label>
            </div>
            
            <Button 
              type="submit" 
              label="Sign In" 
              icon="pi pi-sign-in" 
              iconPos="left"
              class="login-button"
            />
            
            <div class="forgot-password">
              <a href="javascript:;" @click="forgotPassword">Forgot password?</a>
            </div>
          </form>
        </template>
      </Card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import http from '../services/http-common.js';
import { DEFAULT_LOGIN, AUTHORIZATION } from '../services/variables.js';

// PrimeVue components
import Card from 'primevue/card';
import InputText from 'primevue/inputtext';
import Password from 'primevue/password';
import Button from 'primevue/button';
import Checkbox from 'primevue/checkbox';
import Message from 'primevue/message';

// Router
const router = useRouter();

// Reactive state
const messageError = ref(null);
const showFormLogin = ref(true);
const previewImage = ref(null);
const rememberMe = ref(false);

// Reactive form data
const loginForm = reactive({
  email: '',
  password: ''
});

const userLoginResponse = reactive({
  token: null,
  userInformation: {
    userId: null,
    username: null,
    image: null,
    email: null
  }
});

const registerInformation = reactive({
  username: null,
  email: null,
  password: null,
  phone: null
});

// Form data for file uploads
const formData = reactive(new FormData());

// Methods
const getToken = async () => {
  if (!loginForm.email || !loginForm.password) {
    messageError.value = 'Please enter both username and password';
    return;
  }
  
  try {
    const response = await http.post("/authentication/token", {
      email: loginForm.email,
      password: loginForm.password
    });
    
    const userData = JSON.parse(response.data.metadata);
    
    // Update reactive state
    Object.assign(userLoginResponse, userData);
    
    // Store in localStorage
    localStorage.setItem("userId", userLoginResponse.userInformation.userId);
    localStorage.setItem("username", userLoginResponse.userInformation.username);
    localStorage.setItem("image", userLoginResponse.userInformation.image);
    localStorage.setItem("email", userLoginResponse.userInformation.email);
    localStorage.setItem(AUTHORIZATION, userLoginResponse.token);
    
    if (rememberMe.value) {
      localStorage.setItem("rememberMe", "true");
      localStorage.setItem("savedEmail", loginForm.email);
    } else {
      localStorage.removeItem("rememberMe");
      localStorage.removeItem("savedEmail");
    }
    
    // Navigate to default page
    window.location.href = DEFAULT_LOGIN;
  } catch (error) {
    console.error(error);
    messageError.value = error.response?.data?.message || 'Login failed';
  }
};

const setDataToFormRequest = () => {
  formData.append("username", registerInformation.username);
  formData.append("email", registerInformation.email);
  formData.append("password", registerInformation.password);
  formData.append("phone", registerInformation.phone);
};

const showFormRegister = () => {
  showFormLogin.value = false;
  router.push('/register');
};

const forgotPassword = () => {
  // Xử lý quên mật khẩu
  console.log('Forgot password clicked');
};

const onImageChange = (e) => {
  const files = e.target.files || e.dataTransfer.files;
  if (!files.length) return;
  
  formData.append("image", files[0]);
  createImage(files[0]);
};

const createImage = (file) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    previewImage.value = e.target.result;
  };
  reader.readAsDataURL(file);
};

// Lifecycle hooks
onMounted(() => {
  // Check for saved credentials
  if (localStorage.getItem("rememberMe") === "true") {
    rememberMe.value = true;
    loginForm.email = localStorage.getItem("savedEmail") || '';
  }
  
  document.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      getToken();
    }
  });
});
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f5f5f5;
  padding: 2rem;
}

.login-card-container {
  width: 100%;
  max-width: 400px;
}

.login-card {
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  background-color: #ffffff;
  padding: 1rem;
}

.login-card :deep(.p-card-content) {
  padding: 0;
}

.login-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #333;
  margin-top: 0;
  margin-bottom: 2rem;
  text-align: center;
}

.login-form {
  padding: 1.5rem;
}

.field {
  margin-bottom: 2rem;
}

.field label {
  font-weight: 500;
  margin-bottom: 0.75rem;
  display: block;
  color: #555;
}

.p-input-icon-left {
  width: 100%;
}

.p-input-icon-left i {
  color: #777;
}

:deep(.p-password input) {
  width: 100%;
  padding-left: 2.5rem !important;
}

:deep(.p-password .p-icon) {
  right: 0.75rem;
  color: #777;
}

.field-checkbox {
  display: flex;
  align-items: center;
  margin-bottom: 2rem;
  margin-top: 1rem;
}

.field-checkbox label {
  margin-left: 0.75rem;
  cursor: pointer;
  color: #555;
  font-size: 0.9rem;
}

.login-button {
  width: 100%;
  padding: 0.75rem;
  font-size: 1rem;
  margin-bottom: 1.5rem;
}

.login-button :deep(.p-button-label) {
  font-weight: 600;
}

.forgot-password {
  text-align: center;
  margin-top: 1rem;
}

.forgot-password a {
  color: #4e54c8;
  text-decoration: none;
  font-size: 0.9rem;
}

.forgot-password a:hover {
  text-decoration: underline;
}

:deep(.p-inputtext) {
  padding: 0.75rem 0.75rem 0.75rem 2.5rem;
  font-size: 1rem;
}

:deep(.p-checkbox) {
  width: 20px;
  height: 20px;
}

:deep(.p-checkbox .p-checkbox-box.p-highlight) {
  border-color: #4e54c8;
  background: #4e54c8;
}
</style>
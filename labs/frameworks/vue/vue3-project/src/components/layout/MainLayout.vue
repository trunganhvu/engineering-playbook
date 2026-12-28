<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

// UI Components
import Menubar from 'primevue/menubar'
import Button from 'primevue/button'
import Avatar from 'primevue/avatar'
import Menu from 'primevue/menu'
import InputText from 'primevue/inputtext'

const router = useRouter()
const authStore = useAuthStore()
const searchQuery = ref('')
const userMenuRef = ref()

// Check if user is logged in
const isLoggedIn = computed(() => authStore.isLoggedIn)
const user = computed(() => authStore.user)

// Navigation items
const navItems = ref([
  {
    label: 'Home',
    icon: 'pi pi-home',
    command: () => router.push('/')
  },
  {
    label: 'Articles',
    icon: 'pi pi-book',
    command: () => router.push('/articles')
  },
  {
    label: 'Categories',
    icon: 'pi pi-tags',
    items: [
      {
        label: 'Frontend',
        command: () => router.push('/articles?category=frontend')
      },
      {
        label: 'Backend',
        command: () => router.push('/articles?category=backend')
      },
      {
        label: 'CSS',
        command: () => router.push('/articles?category=css')
      },
      {
        label: 'Testing',
        command: () => router.push('/articles?category=testing')
      }
    ]
  }
])

// User menu items
const userMenuItems = ref([
  {
    label: 'Dashboard',
    icon: 'pi pi-th-large',
    command: () => router.push('/dashboard')
  },
  {
    label: 'Profile',
    icon: 'pi pi-user',
    command: () => router.push('/profile')
  },
  {
    separator: true
  },
  {
    label: 'Logout',
    icon: 'pi pi-sign-out',
    command: () => logout()
  }
])

// Handle search
const handleSearch = () => {
  if (searchQuery.value.trim()) {
    router.push({
      path: '/articles',
      query: { title: searchQuery.value }
    })
    searchQuery.value = ''
  }
}

// Logout function
const logout = async () => {
  await authStore.logout()
  router.push('/login')
}

// Toggle user menu
const toggleUserMenu = (event) => {
  userMenuRef.value.toggle(event)
}

// Xóa hàm endTemplate không cần thiết vì đã có template trong phần template
</script>

<template>
  <div class="layout-wrapper">
    <!-- Header -->
    <header class="layout-header">
      <div class="container">
        <div class="header-top">
          <div class="logo" @click="router.push('/')">
            <span class="logo-text">TechNews</span>
          </div>
          <div class="header-right">
            <div class="date-time">{{ new Date().toLocaleDateString() }}</div>
          </div>
        </div>
        <Menubar :model="navItems" class="layout-menubar">
          <template #end>
            <div class="flex align-items-center gap-3">
              <div class="p-input-icon-right">
                <i class="pi pi-search" @click="handleSearch"></i>
                <InputText 
                  v-model="searchQuery" 
                  placeholder="Search..." 
                  class="p-inputtext-sm"
                  @keyup.enter="handleSearch" 
                />
              </div>
              <template v-if="isLoggedIn">
                <Avatar 
                  icon="pi pi-user" 
                  size="normal" 
                  shape="circle" 
                  class="cursor-pointer" 
                  @click="toggleUserMenu" 
                />
                <Menu ref="userMenuRef" :model="userMenuItems" popup />
              </template>
              <template v-else>
                <Button 
                  label="Login" 
                  icon="pi pi-sign-in" 
                  size="small" 
                  @click="router.push('/login')" 
                />
              </template>
            </div>
          </template>
        </Menubar>
      </div>
    </header>

    <!-- Main Content -->
    <main class="layout-main">
      <div class="container">
        <slot></slot>
      </div>
    </main>

    <!-- Footer -->
    <footer class="layout-footer">
      <div class="container">
        <div class="footer-content">
          <div class="footer-section">
            <h4>About TechNews</h4>
            <p>Your source for the latest technology news, tutorials, and insights.</p>
          </div>
          <div class="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><a href="#" @click.prevent="router.push('/')">Home</a></li>
              <li><a href="#" @click.prevent="router.push('/articles')">Articles</a></li>
              <li><a href="#" @click.prevent="router.push('/dashboard')">Dashboard</a></li>
            </ul>
          </div>
          <div class="footer-section">
            <h4>Connect With Us</h4>
            <div class="social-links">
              <a href="#" class="social-link"><i class="pi pi-facebook"></i></a>
              <a href="#" class="social-link"><i class="pi pi-twitter"></i></a>
              <a href="#" class="social-link"><i class="pi pi-linkedin"></i></a>
              <a href="#" class="social-link"><i class="pi pi-github"></i></a>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <p>&copy; {{ new Date().getFullYear() }} TechNews. All rights reserved.</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.layout-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.container {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem; /* Tăng padding ngang */
}

/* Header Styles */
.layout-header {
  background-color: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
  margin-bottom: 1.5rem; /* Thêm margin dưới header */
}

.header-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem 0; /* Tăng padding dọc */
}

.logo {
  cursor: pointer;
  display: flex;
  align-items: center;
}

.logo-text {
  font-size: 1.8rem;
  font-weight: 700;
  color: var(--primary-color);
  letter-spacing: -0.5px;
}

.header-right {
  display: flex;
  align-items: center;
}

.date-time {
  font-size: 0.9rem;
  color: var(--text-color-secondary);
}

.layout-menubar {
  border: none;
  border-radius: 0;
  background-color: var(--surface-0);
  padding: 0.5rem 0; /* Thêm padding cho menubar */
}

/* Main Content Styles */
.layout-main {
  flex: 1;
  padding: 2.5rem 0; /* Tăng padding dọc */
  background-color: var(--surface-50);
  margin-bottom: 2rem; /* Thêm margin dưới */
}

/* Footer Styles */
.layout-footer {
  background-color: var(--surface-900);
  color: var(--surface-0);
  padding: 4rem 0 2rem; /* Tăng padding dọc */
  margin-top: 2rem; /* Thêm margin trên */
}

.footer-content {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 3rem; /* Tăng khoảng cách giữa các section */
  margin-bottom: 3rem; /* Tăng margin dưới */
}

.footer-section {
  flex: 1;
  min-width: 200px;
  margin-bottom: 1.5rem; /* Thêm margin dưới */
}

.footer-section h4 {
  font-size: 1.2rem;
  margin-bottom: 1.5rem; /* Tăng margin dưới */
  color: var(--surface-0);
  position: relative;
}

.footer-section h4::after {
  content: '';
  position: absolute;
  bottom: -10px; /* Điều chỉnh vị trí */
  left: 0;
  width: 50px;
  height: 2px;
  background-color: var(--primary-color);
}

.footer-section ul {
  list-style: none;
  padding: 0;
  margin: 1rem 0 0; /* Thêm margin trên */
}

.footer-section ul li {
  margin-bottom: 0.75rem; /* Tăng margin dưới */
}

.footer-section a {
  color: var(--surface-200);
  text-decoration: none;
  transition: color 0.3s;
  padding: 0.25rem 0; /* Thêm padding dọc */
  display: inline-block; /* Để padding có hiệu lực */
}

.footer-section a:hover {
  color: var(--primary-color);
}

.social-links {
  display: flex;
  gap: 1.25rem; /* Tăng khoảng cách */
  margin-top: 1.5rem; /* Tăng margin trên */
}

.social-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px; /* Tăng kích thước */
  height: 40px; /* Tăng kích thước */
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.1);
  transition: background-color 0.3s;
}

.social-link:hover {
  background-color: var(--primary-color);
}

.footer-bottom {
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding-top: 2rem; /* Tăng padding trên */
  text-align: center;
  font-size: 0.9rem;
  color: var(--surface-300);
  margin-top: 2rem; /* Thêm margin trên */
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .footer-content {
    flex-direction: column;
    gap: 2rem; /* Điều chỉnh khoảng cách cho mobile */
  }
  
  .footer-section {
    margin-bottom: 2.5rem; /* Tăng margin dưới cho mobile */
  }
  
  .layout-main {
    padding: 2rem 0; /* Giảm padding dọc cho mobile */
  }
}

.cursor-pointer {
  cursor: pointer;
}
</style>

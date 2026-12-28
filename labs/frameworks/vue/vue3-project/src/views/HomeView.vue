<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useArticleStore } from '@/stores/article'
import { useUserStore } from '@/stores/user'

// UI Components
import Card from 'primevue/card'
import Button from 'primevue/button'
import Carousel from 'primevue/carousel'
import ProgressSpinner from 'primevue/progressspinner'
import Divider from 'primevue/divider'
import Tag from 'primevue/tag'

const router = useRouter()
const articleStore = useArticleStore()
const userStore = useUserStore()

const loading = ref(true)
const featuredArticles = ref([])
const latestArticles = ref([])
const popularCategories = ref([
  { name: 'Frontend', icon: 'pi pi-desktop', color: '#4CAF50', route: '/articles?category=frontend' },
  { name: 'Backend', icon: 'pi pi-server', color: '#2196F3', route: '/articles?category=backend' },
  { name: 'CSS', icon: 'pi pi-palette', color: '#9C27B0', route: '/articles?category=css' },
  { name: 'Testing', icon: 'pi pi-check-circle', color: '#FF9800', route: '/articles?category=testing' }
])

// Navigate to article detail
const viewArticle = (shortLink) => {
  router.push({ name: 'article', params: { shortLink } })
}

// Format date
const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'short', day: 'numeric' }
  return new Date(dateString).toLocaleDateString(undefined, options)
}

// Truncate text
const truncateText = (text, length = 120) => {
  if (text.length <= length) return text
  return text.substring(0, length) + '...'
}

// Load data
const loadData = async () => {
  loading.value = true
  try {
    // Check auth status
    if (!userStore.isLoggedIn) {
      await userStore.checkAuthStatus()
    }
    
    // Get all articles
    const articlesResponse = await articleStore.searchArticles()
    
    // Set featured articles (first 3)
    featuredArticles.value = articlesResponse.items.slice(0, 3)
    
    // Set latest articles (all sorted by date)
    latestArticles.value = [...articlesResponse.items].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    )
  } catch (error) {
    console.error('Error loading home page data:', error)
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>

<template>
  <div class="home-view">
    <div v-if="loading" class="loading-container">
      <ProgressSpinner />
    </div>
    
    <template v-else>
      <!-- Hero Section with Featured Articles -->
      <section class="hero-section">
        <Carousel :value="featuredArticles" :numVisible="1" :numScroll="1" :autoplayInterval="5000" circular>
          <template #item="slotProps">
            <div class="hero-item" @click="viewArticle(slotProps.data.shortLink)">
              <div class="hero-content">
                <Tag :value="slotProps.data.category" :severity="slotProps.data.category === 'frontend' ? 'success' : slotProps.data.category === 'backend' ? 'info' : slotProps.data.category === 'css' ? 'warning' : 'help'" />
                <h1 class="hero-title">{{ slotProps.data.title }}</h1>
                <p class="hero-description">{{ truncateText(slotProps.data.content, 200) }}</p>
                <div class="hero-meta">
                  <span>By {{ slotProps.data.author }}</span>
                  <span>{{ formatDate(slotProps.data.createdAt) }}</span>
                </div>
                <Button label="Read Article" icon="pi pi-arrow-right" class="p-button-outlined" />
              </div>
            </div>
          </template>
        </Carousel>
      </section>

      <!-- Categories Section -->
      <section class="categories-section">
        <h2 class="section-title">Explore Categories</h2>
        <div class="categories-grid">
          <div 
            v-for="category in popularCategories" 
            :key="category.name" 
            class="category-card"
            @click="router.push(category.route)"
            :style="{ '--category-color': category.color }"
          >
            <div class="category-icon">
              <i :class="category.icon"></i>
            </div>
            <h3>{{ category.name }}</h3>
          </div>
        </div>
      </section>

      <!-- Latest Articles Section -->
      <section class="latest-articles-section">
        <h2 class="section-title">Latest Articles</h2>
        <div class="articles-grid">
          <Card v-for="article in latestArticles" :key="article.id" class="article-card">
            <template #header>
              <div class="article-category">
                <Tag :value="article.category" />
              </div>
            </template>
            <template #title>
              <h3 class="article-title" @click="viewArticle(article.shortLink)">{{ article.title }}</h3>
            </template>
            <template #content>
              <p class="article-excerpt">{{ truncateText(article.content) }}</p>
              <div class="article-meta">
                <span class="article-author">By {{ article.author }}</span>
                <span class="article-date">{{ formatDate(article.createdAt) }}</span>
              </div>
            </template>
            <template #footer>
              <Button 
                label="Read More" 
                icon="pi pi-arrow-right" 
                @click="viewArticle(article.shortLink)" 
                class="p-button-text" 
              />
            </template>
          </Card>
        </div>
        
        <div class="view-all-container">
          <Button 
            label="View All Articles" 
            icon="pi pi-list" 
            @click="router.push('/articles')" 
            class="p-button-outlined" 
          />
        </div>
      </section>

      <!-- Newsletter Section -->
      <section class="newsletter-section">
        <Card>
          <template #title>
            <h2>Stay Updated</h2>
          </template>
          <template #content>
            <p>Subscribe to our newsletter to receive the latest tech news and updates directly in your inbox.</p>
            <div class="newsletter-form">
              <div class="p-inputgroup">
                <input type="text" class="p-inputtext p-component" placeholder="Your email address">
                <Button label="Subscribe" icon="pi pi-envelope" />
              </div>
            </div>
          </template>
        </Card>
      </section>
    </template>
  </div>
</template>

<style scoped>
.home-view {
  width: 100%;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

/* Hero Section */
.hero-section {
  margin-bottom: 4.5rem; /* Tăng margin dưới */
  padding: 1rem; /* Thêm padding */
}

.hero-item {
  height: 450px; /* Tăng chiều cao */
  position: relative;
  background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-color-darker, #2a3990) 100%);
  border-radius: 12px; /* Tăng bo góc */
  overflow: hidden;
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 3rem; /* Tăng padding */
  color: white;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15); /* Thêm đổ bóng */
}

.hero-content {
  max-width: 650px; /* Tăng chiều rộng tối đa */
}

.hero-title {
  font-size: 2.75rem; /* Tăng kích thước font */
  margin: 0.75rem 0 1.5rem; /* Tăng margin */
  line-height: 1.2;
}

.hero-description {
  font-size: 1.2rem; /* Tăng kích thước font */
  margin-bottom: 2rem; /* Tăng margin dưới */
  opacity: 0.9;
  line-height: 1.7; /* Tăng line-height */
}

.hero-meta {
  display: flex;
  gap: 2rem; /* Tăng khoảng cách */
  margin-bottom: 2rem; /* Tăng margin dưới */
  font-size: 1rem; /* Tăng kích thước font */
  opacity: 0.8;
}

/* Categories Section */
.categories-section {
  margin-bottom: 5rem; /* Tăng margin dưới */
  padding: 1.5rem 0; /* Thêm padding dọc */
}

.section-title {
  font-size: 2rem; /* Tăng kích thước font */
  margin-bottom: 2.5rem; /* Tăng margin dưới */
  position: relative;
  padding-bottom: 1rem; /* Tăng padding dưới */
}

.section-title::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 80px; /* Tăng chiều rộng */
  height: 4px; /* Tăng chiều cao */
  background-color: var(--primary-color);
}

.categories-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); /* Tăng kích thước tối thiểu */
  gap: 2.5rem; /* Tăng khoảng cách */
  padding: 1rem; /* Thêm padding */
}

.category-card {
  background-color: white;
  border-radius: 12px; /* Tăng bo góc */
  padding: 2rem; /* Tăng padding */
  text-align: center;
  box-shadow: 0 6px 15px rgba(0, 0, 0, 0.08); /* Tăng đổ bóng */
  transition: transform 0.3s, box-shadow 0.3s;
  cursor: pointer;
}

.category-card:hover {
  transform: translateY(-8px); /* Tăng khoảng cách */
  box-shadow: 0 12px 20px rgba(0, 0, 0, 0.15); /* Tăng đổ bóng */
}

.category-icon {
  width: 70px; /* Tăng kích thước */
  height: 70px; /* Tăng kích thước */
  border-radius: 50%;
  background-color: var(--category-color, var(--primary-color));
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.5rem; /* Tăng margin dưới */
}

.category-icon i {
  font-size: 1.75rem; /* Tăng kích thước font */
  color: white;
}

.category-card h3 {
  font-size: 1.3rem; /* Tăng kích thước font */
  color: var(--text-color);
  margin-top: 0.75rem; /* Thêm margin trên */
}

/* Latest Articles Section */
.latest-articles-section {
  margin-bottom: 5rem; /* Tăng margin dưới */
  padding: 1.5rem 0; /* Thêm padding dọc */
}

.articles-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); /* Tăng kích thước tối thiểu */
  gap: 2.5rem; /* Tăng khoảng cách */
  margin-bottom: 3rem; /* Tăng margin dưới */
  padding: 1rem; /* Thêm padding */
}

.article-card {
  height: 100%;
  transition: transform 0.3s, box-shadow 0.3s;
  border-radius: 12px; /* Thêm bo góc */
  overflow: hidden; /* Đảm bảo bo góc có hiệu lực */
}

.article-card:hover {
  transform: translateY(-8px); /* Tăng khoảng cách */
  box-shadow: 0 12px 20px rgba(0, 0, 0, 0.15); /* Tăng đổ bóng */
}

.article-title {
  cursor: pointer;
  transition: color 0.2s;
  padding: 0.5rem 0; /* Thêm padding dọc */
  font-size: 1.4rem; /* Tăng kích thước font */
}

.article-title:hover {
  color: var(--primary-color);
}

.article-excerpt {
  color: var(--text-color-secondary);
  margin-bottom: 1.5rem; /* Tăng margin dưới */
  line-height: 1.7; /* Tăng line-height */
  font-size: 1.05rem; /* Tăng kích thước font */
}

.article-meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
  color: var(--text-color-secondary);
  margin-bottom: 1rem; /* Tăng margin dưới */
  padding: 0.5rem 0; /* Thêm padding dọc */
}

.view-all-container {
  text-align: center;
  margin-top: 2.5rem; /* Tăng margin trên */
}

.view-all-container .p-button {
  padding: 0.75rem 1.5rem; /* Tăng padding */
  font-size: 1.1rem; /* Tăng kích thước font */
}

/* Newsletter Section */
.newsletter-section {
  margin-bottom: 3rem; /* Tăng margin dưới */
  padding: 1.5rem; /* Thêm padding */
}

.newsletter-section .p-card {
  border-radius: 12px; /* Tăng bo góc */
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1); /* Tăng đổ bóng */
}

.newsletter-section h2 {
  font-size: 1.8rem; /* Tăng kích thước font */
  margin-bottom: 1rem; /* Thêm margin dưới */
}

.newsletter-section p {
  font-size: 1.1rem; /* Tăng kích thước font */
  margin-bottom: 1.5rem; /* Thêm margin dưới */
  line-height: 1.6; /* Tăng line-height */
}

.newsletter-form {
  margin-top: 2rem; /* Tăng margin trên */
}

.newsletter-form .p-inputtext {
  padding: 0.75rem 1rem; /* Tăng padding */
  font-size: 1.05rem; /* Tăng kích thước font */
}

.newsletter-form .p-button {
  padding: 0.75rem 1.5rem; /* Tăng padding */
  font-size: 1.05rem; /* Tăng kích thước font */
}

/* Responsive Adjustments */
@media (max-width: 768px) {
  .hero-item {
    height: 350px; /* Giảm chiều cao cho mobile */
    padding: 2rem; /* Giảm padding cho mobile */
  }
  
  .hero-title {
    font-size: 2rem; /* Giảm kích thước font cho mobile */
  }
  
  .hero-description {
    font-size: 1.1rem; /* Giảm kích thước font cho mobile */
  }
  
  .categories-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1.5rem; /* Giảm khoảng cách cho mobile */
  }
  
  .articles-grid {
    grid-template-columns: 1fr;
    gap: 2rem; /* Giảm khoảng cách cho mobile */
  }
  
  .section-title {
    font-size: 1.8rem; /* Giảm kích thước font cho mobile */
    margin-bottom: 2rem; /* Giảm margin cho mobile */
  }
  
  .hero-section,
  .categories-section,
  .latest-articles-section {
    margin-bottom: 3.5rem; /* Giảm margin cho mobile */
  }
}

@media (max-width: 480px) {
  .categories-grid {
    grid-template-columns: 1fr;
  }
  
  .hero-item {
    height: 300px; /* Giảm chiều cao cho mobile nhỏ */
    padding: 1.5rem; /* Giảm padding cho mobile nhỏ */
  }
  
  .hero-title {
    font-size: 1.8rem; /* Giảm kích thước font cho mobile nhỏ */
  }
  
  .hero-meta {
    flex-direction: column;
    gap: 0.75rem; /* Giảm khoảng cách cho mobile nhỏ */
  }
}
</style>

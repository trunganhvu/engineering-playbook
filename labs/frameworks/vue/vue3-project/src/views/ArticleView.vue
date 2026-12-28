<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useArticleStore } from '@/stores/article'

// UI Components
import ProgressSpinner from 'primevue/progressspinner'
import Button from 'primevue/button'
import Divider from 'primevue/divider'
import Tag from 'primevue/tag'
import Avatar from 'primevue/avatar'
import Card from 'primevue/card'
import Toast from 'primevue/toast'
import { useToast } from 'primevue/usetoast'

const route = useRoute()
const router = useRouter()
const articleStore = useArticleStore()
const toast = useToast()

const shortLink = ref(route.params.shortLink)
const loading = ref(false)
const relatedArticles = ref([])

// Format date
const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'long', day: 'numeric' }
  return new Date(dateString).toLocaleDateString(undefined, options)
}

// Get tag severity based on category
const getTagSeverity = (category) => {
  switch (category) {
    case 'frontend': return 'success'
    case 'backend': return 'info'
    case 'css': return 'warning'
    case 'testing': return 'help'
    default: return null
  }
}

// Computed property for article reading time
const readingTime = computed(() => {
  if (!articleStore.currentArticle) return '0 min read'
  
  const wordsPerMinute = 200
  const wordCount = articleStore.currentArticle.content.split(/\s+/).length
  const minutes = Math.ceil(wordCount / wordsPerMinute)
  
  return `${minutes} min read`
})

// Navigate to another article
const viewArticle = (shortLink) => {
  router.push({ name: 'article', params: { shortLink } })
}

// Share article
const shareArticle = () => {
  if (navigator.share) {
    navigator.share({
      title: articleStore.currentArticle.title,
      text: articleStore.currentArticle.content.substring(0, 100) + '...',
      url: window.location.href
    })
      .catch((error) => console.log('Error sharing', error))
  } else {
    // Fallback for browsers that don't support navigator.share
    navigator.clipboard.writeText(window.location.href)
    toast.add({ severity: 'success', summary: 'Link Copied', detail: 'Article link copied to clipboard', life: 3000 })
  }
}

// Fetch article data
const fetchArticle = async () => {
  if (!shortLink.value) return
  
  loading.value = true
  try {
    await articleStore.getArticleByShortLink(shortLink.value)
    
    // Get related articles (same category)
    if (articleStore.currentArticle) {
      const response = await articleStore.getArticlesByCategory(articleStore.currentArticle.category)
      relatedArticles.value = response.items
        .filter(article => article.id !== articleStore.currentArticle.id)
        .slice(0, 3)
    }
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.message || 'Failed to load article', life: 3000 })
  } finally {
    loading.value = false
  }
}

onMounted(fetchArticle)
</script>

<template>
  <div class="article-view">
    <Toast />
    
    <div v-if="loading" class="loading-container">
      <ProgressSpinner />
    </div>
    
    <div v-else-if="articleStore.currentArticle" class="article-content">
      <!-- Article Header -->
      <div class="article-header">
        <Tag 
          :value="articleStore.currentArticle.category" 
          :severity="getTagSeverity(articleStore.currentArticle.category)" 
          class="article-category-tag" 
        />
        
        <h1 class="article-title">{{ articleStore.currentArticle.title }}</h1>
        
        <div class="article-meta">
          <div class="article-author">
            <Avatar icon="pi pi-user" shape="circle" size="small" />
            <span>{{ articleStore.currentArticle.author }}</span>
          </div>
          <div class="article-info">
            <span class="article-date">{{ formatDate(articleStore.currentArticle.createdAt) }}</span>
            <span class="article-reading-time">{{ readingTime }}</span>
          </div>
        </div>
        
        <div class="article-actions">
          <Button icon="pi pi-share-alt" class="p-button-rounded p-button-text" @click="shareArticle" />
          <Button icon="pi pi-bookmark" class="p-button-rounded p-button-text" />
        </div>
      </div>
      
      <Divider />
      
      <!-- Article Body -->
      <div class="article-body">
        <p class="article-text">{{ articleStore.currentArticle.content }}</p>
      </div>
      
      <Divider />
      
      <!-- Article Footer -->
      <div class="article-footer">
        <div class="article-tags">
          <Tag 
            :value="articleStore.currentArticle.category" 
            :severity="getTagSeverity(articleStore.currentArticle.category)" 
          />
        </div>
        
        <div class="article-navigation">
          <Button 
            icon="pi pi-arrow-left" 
            label="Back to Articles" 
            class="p-button-outlined" 
            @click="router.push('/articles')" 
          />
        </div>
      </div>
      
      <!-- Related Articles -->
      <div v-if="relatedArticles.length > 0" class="related-articles">
        <h2 class="related-title">Related Articles</h2>
        
        <div class="related-grid">
          <Card v-for="article in relatedArticles" :key="article.id" class="related-card">
            <template #header>
              <Tag :value="article.category" :severity="getTagSeverity(article.category)" />
            </template>
            <template #title>
              <h3 class="related-article-title" @click="viewArticle(article.shortLink)">{{ article.title }}</h3>
            </template>
            <template #content>
              <p class="related-article-excerpt">{{ article.content.substring(0, 100) }}...</p>
              <div class="related-article-meta">
                <span>By {{ article.author }}</span>
                <span>{{ formatDate(article.createdAt) }}</span>
              </div>
            </template>
            <template #footer>
              <Button 
                label="Read Article" 
                icon="pi pi-arrow-right" 
                class="p-button-text" 
                @click="viewArticle(article.shortLink)" 
              />
            </template>
          </Card>
        </div>
      </div>
    </div>
    
    <div v-else class="not-found">
      <Card>
        <template #title>Article Not Found</template>
        <template #content>
          <p>The article you are looking for does not exist or has been removed.</p>
        </template>
        <template #footer>
          <Button icon="pi pi-arrow-left" label="Back to Articles" @click="router.push('/articles')" />
        </template>
      </Card>
    </div>
  </div>
</template>

<style scoped>
.article-view {
  max-width: 900px; /* Tăng chiều rộng tối đa */
  margin: 0 auto;
  padding: 0 1.5rem; /* Thêm padding ngang */
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 4rem 0; /* Tăng padding dọc */
  min-height: 400px; /* Thêm chiều cao tối thiểu */
}

/* Article Header */
.article-header {
  margin-bottom: 2.5rem; /* Tăng margin dưới */
  padding: 1.5rem; /* Thêm padding */
  background-color: var(--surface-0); /* Thêm màu nền */
  border-radius: 12px; /* Thêm bo góc */
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05); /* Thêm đổ bóng */
}

.article-category-tag {
  margin-bottom: 1.5rem; /* Tăng margin dưới */
}

.article-title {
  font-size: 2.75rem; /* Tăng kích thước font */
  line-height: 1.2;
  margin-bottom: 2rem; /* Tăng margin dưới */
  font-weight: 700;
  letter-spacing: -0.5px; /* Thêm letter-spacing */
}

.article-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem; /* Tăng margin dưới */
  padding: 1rem 0; /* Thêm padding dọc */
  border-bottom: 1px solid var(--surface-200); /* Thêm đường viền dưới */
}

.article-author {
  display: flex;
  align-items: center;
  gap: 0.75rem; /* Tăng khoảng cách */
  font-weight: 500;
}

.article-info {
  display: flex;
  align-items: center;
  gap: 1.5rem; /* Tăng khoảng cách */
  color: var(--text-color-secondary);
  font-size: 0.95rem; /* Tăng kích thước font */
}

.article-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem; /* Tăng khoảng cách */
  margin-top: 1.5rem; /* Thêm margin trên */
}

/* Article Body */
.article-body {
  margin: 3rem 0; /* Tăng margin dọc */
  padding: 0 1.5rem; /* Thêm padding ngang */
}

.article-text {
  font-size: 1.2rem; /* Tăng kích thước font */
  line-height: 1.9; /* Tăng line-height */
  color: var(--text-color);
  white-space: pre-line;
  letter-spacing: 0.01em; /* Thêm letter-spacing */
}

/* Article Footer */
.article-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 3rem 0; /* Tăng margin dọc */
  padding: 1.5rem; /* Thêm padding */
  background-color: var(--surface-50); /* Thêm màu nền */
  border-radius: 12px; /* Thêm bo góc */
}

.article-tags {
  display: flex;
  gap: 0.75rem; /* Tăng khoảng cách */
}

/* Related Articles */
.related-articles {
  margin-top: 4rem; /* Tăng margin trên */
  padding: 2rem; /* Thêm padding */
  background-color: var(--surface-50); /* Thêm màu nền */
  border-radius: 12px; /* Thêm bo góc */
}

.related-title {
  font-size: 1.75rem; /* Tăng kích thước font */
  margin-bottom: 2rem; /* Tăng margin dưới */
  position: relative;
  padding-bottom: 0.75rem; /* Tăng padding dưới */
  text-align: center; /* Căn giữa */
}

.related-title::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%; /* Căn giữa */
  transform: translateX(-50%); /* Căn giữa */
  width: 80px; /* Tăng chiều rộng */
  height: 3px; /* Tăng chiều cao */
  background-color: var(--primary-color);
}

.related-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); /* Tăng kích thước tối thiểu */
  gap: 2rem; /* Tăng khoảng cách */
  margin-top: 2rem; /* Thêm margin trên */
}

.related-card {
  height: 100%;
  transition: transform 0.3s, box-shadow 0.3s;
  border-radius: 10px; /* Thêm bo góc */
  overflow: hidden; /* Đảm bảo bo góc có hiệu lực */
}

.related-card:hover {
  transform: translateY(-8px); /* Tăng khoảng cách */
  box-shadow: 0 12px 20px rgba(0, 0, 0, 0.1); /* Tăng đổ bóng */
}

.related-article-title {
  cursor: pointer;
  font-size: 1.2rem; /* Tăng kích thước font */
  transition: color 0.2s;
  line-height: 1.4; /* Thêm line-height */
  margin-bottom: 0.75rem; /* Thêm margin dưới */
}

.related-article-title:hover {
  color: var(--primary-color);
}

.related-article-excerpt {
  color: var(--text-color-secondary);
  margin-bottom: 1.5rem; /* Tăng margin dưới */
  line-height: 1.6; /* Tăng line-height */
  font-size: 0.95rem; /* Tăng kích thước font */
}

.related-article-meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem; /* Tăng kích thước font */
  color: var(--text-color-secondary);
  padding-top: 0.75rem; /* Thêm padding trên */
  border-top: 1px solid var(--surface-200); /* Thêm đường viền trên */
}

.not-found {
  text-align: center;
  max-width: 550px; /* Tăng chiều rộng tối đa */
  margin: 4rem auto; /* Tăng margin dọc */
  padding: 2rem; /* Thêm padding */
  background-color: var(--surface-50); /* Thêm màu nền */
  border-radius: 12px; /* Thêm bo góc */
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05); /* Thêm đổ bóng */
}

.not-found .p-card {
  box-shadow: none; /* Loại bỏ đổ bóng của card */
}

/* Responsive Adjustments */
@media (max-width: 768px) {
  .article-title {
    font-size: 2.2rem; /* Điều chỉnh kích thước font cho mobile */
    margin-bottom: 1.5rem; /* Điều chỉnh margin cho mobile */
  }
  
  .article-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem; /* Tăng khoảng cách cho mobile */
    padding-bottom: 1rem; /* Thêm padding dưới cho mobile */
  }
  
  .article-text {
    font-size: 1.1rem; /* Điều chỉnh kích thước font cho mobile */
    padding: 0; /* Loại bỏ padding cho mobile */
  }
  
  .related-grid {
    grid-template-columns: 1fr;
    gap: 1.5rem; /* Giảm khoảng cách cho mobile */
  }
  
  .article-header,
  .article-footer,
  .related-articles {
    padding: 1rem; /* Giảm padding cho mobile */
    margin-bottom: 2rem; /* Giảm margin cho mobile */
  }
  
  .article-body {
    margin: 2rem 0; /* Giảm margin cho mobile */
  }
}
</style>

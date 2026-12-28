<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useArticleStore } from '@/stores/article'

// UI Components
import Card from 'primevue/card'
import InputText from 'primevue/inputtext'
import Dropdown from 'primevue/dropdown'
import Button from 'primevue/button'
import DataView from 'primevue/dataview'
import ProgressSpinner from 'primevue/progressspinner'
import Toast from 'primevue/toast'
import { useToast } from 'primevue/usetoast'
import Tag from 'primevue/tag'
import Divider from 'primevue/divider'
import Avatar from 'primevue/avatar'

const router = useRouter()
const route = useRoute()
const articleStore = useArticleStore()
const toast = useToast()

const searchFilters = ref({
  title: route.query.title || '',
  link: '',
  shortLink: '',
  category: route.query.category || null
})

const loading = ref(false)
const categories = ref([
  { name: 'All Categories', value: null },
  { name: 'Frontend', value: 'frontend' },
  { name: 'Backend', value: 'backend' },
  { name: 'CSS', value: 'css' },
  { name: 'Testing', value: 'testing' }
])

const layout = ref('grid')

// Format date
const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'short', day: 'numeric' }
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

// Truncate text
const truncateText = (text, length = 120) => {
  if (!text || text.length <= length) return text
  return text.substring(0, length) + '...'
}

// Search articles
const searchArticles = async () => {
  loading.value = true
  
  // Create filters object, omitting null/empty values
  const filters = Object.entries(searchFilters.value)
    .filter(([_, value]) => value !== null && value !== '')
    .reduce((obj, [key, value]) => ({ ...obj, [key]: value }), {})
  
  try {
    await articleStore.searchArticles(filters)
    
    // Update URL query params
    router.replace({
      query: {
        ...(searchFilters.value.title ? { title: searchFilters.value.title } : {}),
        ...(searchFilters.value.category ? { category: searchFilters.value.category } : {})
      }
    })
    
    if (articleStore.articles.length === 0) {
      toast.add({ severity: 'info', summary: 'Info', detail: 'No articles found matching your criteria', life: 3000 })
    }
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.message || 'Search failed', life: 3000 })
  } finally {
    loading.value = false
  }
}

// Reset search filters
const resetFilters = () => {
  searchFilters.value = {
    title: '',
    link: '',
    shortLink: '',
    category: null
  }
  
  // Update URL
  router.replace({ query: {} })
  
  // Refresh search
  searchArticles()
}

// Navigate to article detail
const viewArticle = (shortLink) => {
  if (shortLink) {
    router.push({ name: 'article', params: { shortLink } })
  }
}

// Computed property for search results message
const resultsMessage = computed(() => {
  if (articleStore.totalArticles === 0) {
    return 'No articles found'
  } else if (articleStore.totalArticles === 1) {
    return '1 article found'
  } else {
    return `${articleStore.totalArticles} articles found`
  }
})

// Grid item template
const gridItemTemplate = (article) => {
  return (
    <div class="col-12 sm:col-6 lg:col-4 xl:col-3 p-2">
      <div class="article-grid-item p-4">
        <div class="mb-2">
          <Tag value={article.category} severity={getTagSeverity(article.category)} />
        </div>
        <h3 class="article-grid-title mb-2" onClick={() => viewArticle(article.shortLink)}>
          {article.title}
        </h3>
        <p class="article-grid-excerpt mb-3">{truncateText(article.content, 100)}</p>
        <div class="article-grid-meta mb-3">
          <span class="article-grid-author">By {article.author}</span>
          <span class="article-grid-date">{formatDate(article.createdAt)}</span>
        </div>
        <Button 
          label="Read More" 
          icon="pi pi-arrow-right" 
          class="p-button-text p-button-sm" 
          onClick={() => viewArticle(article.shortLink)} 
        />
      </div>
    </div>
  )
}

// List item template
const listItemTemplate = (article) => {
  return (
    <div class="col-12 p-2">
      <div class="article-list-item p-3">
        <div class="article-list-content">
          <div class="article-list-header">
            <Tag value={article.category} severity={getTagSeverity(article.category)} />
            <span class="article-list-date">{formatDate(article.createdAt)}</span>
          </div>
          <h3 class="article-list-title" onClick={() => viewArticle(article.shortLink)}>
            {article.title}
          </h3>
          <p class="article-list-excerpt">{truncateText(article.content, 200)}</p>
          <div class="article-list-footer">
            <div class="article-list-author">
              <Avatar icon="pi pi-user" shape="circle" size="small" />
              <span>{article.author}</span>
            </div>
            <Button 
              label="Read More" 
              icon="pi pi-arrow-right" 
              class="p-button-text p-button-sm" 
              onClick={() => viewArticle(article.shortLink)} 
            />
          </div>
        </div>
      </div>
    </div>
  )
}

onMounted(async () => {
  // Load all articles on initial load or apply URL filters
  loading.value = true
  try {
    // Create filters from URL query params
    const filters = {}
    if (route.query.title) filters.title = route.query.title
    if (route.query.category) filters.category = route.query.category
    
    await articleStore.searchArticles(filters)
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.message || 'Failed to load articles', life: 3000 })
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="article-search-view">
    <Toast />
    
    <!-- Search Header -->
    <div class="search-header">
      <h1 class="search-title">Search Articles</h1>
      <p class="search-description">Find the latest technology articles and tutorials</p>
    </div>
    
    <!-- Search Form -->
    <Card class="search-card">
      <template #content>
        <div class="search-form p-fluid">
          <div class="grid">
            <div class="col-12 md:col-6">
              <span class="p-float-label">
                <InputText id="title" v-model="searchFilters.title" @keyup.enter="searchArticles" />
                <label for="title">Article Title</label>
              </span>
            </div>
            
            <div class="col-12 md:col-6">
              <span class="p-float-label">
                <Dropdown id="category" v-model="searchFilters.category" :options="categories" optionLabel="name" optionValue="value" />
                <label for="category">Category</label>
              </span>
            </div>
          </div>
          
          <div class="search-actions">
            <Button label="Reset" icon="pi pi-refresh" class="p-button-outlined mr-2" @click="resetFilters" />
            <Button label="Search" icon="pi pi-search" @click="searchArticles" />
          </div>
        </div>
      </template>
    </Card>
    
    <div v-if="loading" class="loading-container">
      <ProgressSpinner />
    </div>
    
    <div v-else class="search-results">
      <!-- Results Header -->
      <div class="results-header">
        <h2 class="results-title">Results</h2>
        <div class="results-controls">
          <span class="results-count">{{ resultsMessage }}</span>
          <div class="layout-buttons">
            <Button 
              icon="pi pi-th-large" 
              class="p-button-text p-button-rounded" 
              :class="{ 'p-button-outlined': layout === 'grid' }"
              @click="layout = 'grid'" 
            />
            <Button 
              icon="pi pi-list" 
              class="p-button-text p-button-rounded" 
              :class="{ 'p-button-outlined': layout === 'list' }"
              @click="layout = 'list'" 
            />
          </div>
        </div>
      </div>
      
      <Divider />
      
      <!-- Results Grid -->
      <DataView 
        :value="articleStore.articles" 
        :layout="layout" 
        :paginator="true" 
        :rows="8"
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
        :rowsPerPageOptions="[8, 16, 24]"
      >
        <template #grid>
          <div class="grid">
            <div v-for="article in articleStore.articles" :key="article.id" class="col-12 sm:col-6 lg:col-4 xl:col-3 p-2">
              <div class="article-grid-item">
                <div class="mb-2">
                  <Tag :value="article.category" :severity="getTagSeverity(article.category)" />
                </div>
                <h3 class="article-grid-title mb-2" @click="viewArticle(article.shortLink)">
                  {{ article.title }}
                </h3>
                <p class="article-grid-excerpt mb-3">{{ truncateText(article.content, 100) }}</p>
                <div class="article-grid-meta mb-3">
                  <span class="article-grid-author">By {{ article.author }}</span>
                  <span class="article-grid-date">{{ formatDate(article.createdAt) }}</span>
                </div>
                <Button 
                  label="Read More" 
                  icon="pi pi-arrow-right" 
                  class="p-button-text p-button-sm" 
                  @click="viewArticle(article.shortLink)" 
                />
              </div>
            </div>
          </div>
        </template>
        
        <template #list>
          <div class="grid">
            <div v-for="article in articleStore.articles" :key="article.id" class="col-12 p-2">
              <div class="article-list-item">
                <div class="article-list-content">
                  <div class="article-list-header">
                    <Tag :value="article.category" :severity="getTagSeverity(article.category)" />
                    <span class="article-list-date">{{ formatDate(article.createdAt) }}</span>
                  </div>
                  <h3 class="article-list-title" @click="viewArticle(article.shortLink)">
                    {{ article.title }}
                  </h3>
                  <p class="article-list-excerpt">{{ truncateText(article.content, 200) }}</p>
                  <div class="article-list-footer">
                    <div class="article-list-author">
                      <Avatar icon="pi pi-user" shape="circle" size="small" />
                      <span>{{ article.author }}</span>
                    </div>
                    <Button 
                      label="Read More" 
                      icon="pi pi-arrow-right" 
                      class="p-button-text p-button-sm" 
                      @click="viewArticle(article.shortLink)" 
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>
        
        <template #empty>
          <div class="empty-message">
            <i class="pi pi-search-minus empty-icon"></i>
            <h3>No articles found</h3>
            <p>Try adjusting your search criteria or browse all articles</p>
            <Button label="View All Articles" icon="pi pi-list" class="p-button-outlined" @click="resetFilters" />
          </div>
        </template>
      </DataView>
    </div>
  </div>
</template>

<style scoped>
.article-search-view {
  width: 100%;
}

/* Search Header */
.search-header {
  text-align: center;
  margin-bottom: 2rem;
}

.search-title {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
  font-weight: 700;
  color: var(--text-color);
}

.search-description {
  font-size: 1.1rem;
  color: var(--text-color-secondary);
}

/* Search Form */
.search-card {
  margin-bottom: 2rem;
  border-radius: 8px;
}

.search-form {
  padding: 1rem 0;
}

.search-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 2rem;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 3rem 0;
}

/* Results Header */
.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.results-title {
  font-size: 1.5rem;
  font-weight: 600;
  margin: 0;
}

.results-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.results-count {
  color: var(--text-color-secondary);
  font-size: 0.9rem;
}

.layout-buttons {
  display: flex;
  gap: 0.25rem;
}

/* Grid View */
.article-grid-item {
  background-color: white;
  border-radius: 8px;
  padding: 1.25rem;
  height: 100%;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: transform 0.3s, box-shadow 0.3s;
}

.article-grid-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 15px rgba(0, 0, 0, 0.1);
}

.article-grid-title {
  font-size: 1.2rem;
  margin: 0.75rem 0;
  cursor: pointer;
  transition: color 0.2s;
  line-height: 1.4;
}

.article-grid-title:hover {
  color: var(--primary-color);
}

.article-grid-excerpt {
  color: var(--text-color-secondary);
  font-size: 0.9rem;
  line-height: 1.5;
  margin-bottom: 1rem;
}

.article-grid-meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
  color: var(--text-color-secondary);
}

/* List View */
.article-list-item {
  background-color: white;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: transform 0.3s, box-shadow 0.3s;
}

.article-list-item:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 15px rgba(0, 0, 0, 0.1);
}

.article-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.article-list-date {
  font-size: 0.85rem;
  color: var(--text-color-secondary);
}

.article-list-title {
  font-size: 1.5rem;
  margin: 0.75rem 0;
  cursor: pointer;
  transition: color 0.2s;
  line-height: 1.3;
}

.article-list-title:hover {
  color: var(--primary-color);
}

.article-list-excerpt {
  color: var(--text-color-secondary);
  line-height: 1.6;
  margin-bottom: 1.5rem;
}

.article-list-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.article-list-author {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
}

/* Empty State */
.empty-message {
  text-align: center;
  padding: 3rem 0;
}

.empty-icon {
  font-size: 3rem;
  color: var(--text-color-secondary);
  margin-bottom: 1rem;
}

.empty-message h3 {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
}

.empty-message p {
  color: var(--text-color-secondary);
  margin-bottom: 1.5rem;
}

/* Responsive Adjustments */
@media (max-width: 768px) {
  .search-title {
    font-size: 2rem;
  }
  
  .results-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .results-controls {
    width: 100%;
    justify-content: space-between;
  }
  
  .article-list-footer {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
}
</style>

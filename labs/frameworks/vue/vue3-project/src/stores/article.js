import { defineStore } from 'pinia'
import { ref } from 'vue'
import articleService from '@/services/article.service'

export const useArticleStore = defineStore('article', () => {
  const articles = ref([])
  const currentArticle = ref(null)
  const isLoading = ref(false)
  const error = ref(null)
  const totalArticles = ref(0)

  // Search articles
  const searchArticles = async (filters = {}) => {
    isLoading.value = true
    error.value = null
    
    try {
      const response = await articleService.searchArticles(filters)
      articles.value = response.items
      totalArticles.value = response.total
      return response
    } catch (err) {
      error.value = err.message || 'Failed to search articles'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  // Get article by short link
  const getArticleByShortLink = async (shortLink) => {
    isLoading.value = true
    error.value = null
    
    try {
      const article = await articleService.getArticleByShortLink(shortLink)
      currentArticle.value = article
      return article
    } catch (err) {
      error.value = err.message || 'Failed to fetch article'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  // Get articles by category
  const getArticlesByCategory = async (category) => {
    isLoading.value = true
    error.value = null
    
    try {
      const response = await articleService.getArticlesByCategory(category)
      articles.value = response.items
      totalArticles.value = response.total
      return response
    } catch (err) {
      error.value = err.message || 'Failed to fetch articles by category'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  // Get recent articles
  const getRecentArticles = async (limit = 5) => {
    isLoading.value = true
    error.value = null
    
    try {
      const response = await articleService.getRecentArticles(limit)
      articles.value = response.items
      totalArticles.value = response.total
      return response
    } catch (err) {
      error.value = err.message || 'Failed to fetch recent articles'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  return {
    articles,
    currentArticle,
    isLoading,
    error,
    totalArticles,
    searchArticles,
    getArticleByShortLink,
    getArticlesByCategory,
    getRecentArticles
  }
})

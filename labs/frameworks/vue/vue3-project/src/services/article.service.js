import apiClient from './http.service'

class ArticleService {
  /**
   * Search articles with filters
   * @param {Object} filters - Search filters
   * @param {string} [filters.title] - Filter by title
   * @param {string} [filters.link] - Filter by article link
   * @param {string} [filters.shortLink] - Filter by article short link
   * @param {string} [filters.category] - Filter by category
   * @returns {Promise<Object>} - Search results with total count and items
   */
  async searchArticles(filters = {}) {
    return apiClient.post('/api/article/search', filters)
  }

  /**
   * Get article by short link
   * @param {string} shortLink - Article short link
   * @returns {Promise<Object>} - Article data
   */
  async getArticleByShortLink(shortLink) {
    return apiClient.get(`/api/article/${shortLink}`)
  }

  /**
   * Get articles by category
   * @param {string} category - Category name
   * @returns {Promise<Object>} - Search results with articles in the category
   */
  async getArticlesByCategory(category) {
    return this.searchArticles({ category })
  }

  /**
   * Get recent articles
   * @param {number} limit - Number of articles to retrieve
   * @returns {Promise<Object>} - Search results with recent articles
   */
  async getRecentArticles(limit = 5) {
    const result = await this.searchArticles()
    // Sort by date and limit results
    const sortedArticles = result.items.sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    ).slice(0, limit)
    
    return {
      total: sortedArticles.length,
      items: sortedArticles
    }
  }
}

export default new ArticleService()

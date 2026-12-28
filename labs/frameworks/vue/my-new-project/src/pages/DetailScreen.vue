<template>
  <div class="detail-container">
    <div class="detail-header">
      <Button 
        label="Back" 
        icon="pi pi-arrow-left" 
        @click="goBack" 
        class="p-button-secondary"
      />
    </div>
    
    <div v-if="loading" class="detail-loading">
      <ProgressSpinner />
      <p>Loading details...</p>
    </div>
    
    <div v-else-if="error" class="detail-error">
      <Message severity="error" :closable="false">{{ error }}</Message>
    </div>
    
    <div v-else-if="detail" class="detail-content">
      <Card>
        <template #header>
          <div class="detail-title">
            <h2>{{ detail.name }}</h2>
            <Tag :value="detail.alpha_two_code" severity="info" />
          </div>
        </template>
        
        <template #content>
          <div class="detail-info">
            <DataView :value="detailItems" layout="list">
              <template #list="slotProps">
                <div class="detail-item" v-for="(item, index) in slotProps.items" :key="index">
                  <div class="detail-item-label">{{ item.label }}</div>
                  <div class="detail-item-value">{{ item.value }}</div>
                </div>
              </template>
            </DataView>
          </div>
        </template>
        
        <template #footer>
          <div class="detail-actions">
            <Button 
              label="Visit Website" 
              icon="pi pi-external-link" 
              class="p-button-outlined"
              v-if="detail.web_pages && detail.web_pages.length > 0"
              @click="visitWebsite(detail.web_pages[0])"
            />
          </div>
        </template>
      </Card>
    </div>
    
    <div v-else class="detail-not-found">
      <Message severity="info" :closable="false">No details found for this item.</Message>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import http from '../services/http-common.js';

// PrimeVue components
import Button from 'primevue/button';
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import DataView from 'primevue/dataview';
import Message from 'primevue/message';
import ProgressSpinner from 'primevue/progressspinner';

// Router
const router = useRouter();
const route = useRoute();

// Reactive state
const detail = ref(null);
const loading = ref(true);
const error = ref(null);

// Computed properties
const detailItems = computed(() => {
  if (!detail.value) return [];
  
  return [
    { label: 'Name', value: detail.value.name },
    { label: 'Country', value: detail.value.country },
    { label: 'Alpha Two Code', value: detail.value.alpha_two_code },
    { label: 'Domains', value: detail.value.domains ? detail.value.domains.join(', ') : 'N/A' },
    { label: 'Web Pages', value: detail.value.web_pages ? detail.value.web_pages.join(', ') : 'N/A' }
  ];
});

// Methods
const goBack = () => {
  router.go(-1); // Quay lại màn hình trước
};

const visitWebsite = (url) => {
  window.open(url, '_blank');
};

const fetchDetail = async () => {
  const { country, name } = route.query;
  
  if (!country || !name) {
    error.value = 'Missing required parameters';
    loading.value = false;
    return;
  }
  
  try {
    loading.value = true;
    error.value = null;
    
    const response = await http.get(`/search?country=${country}&name=${name}`);
    
    if (response.data.length > 0) {
      detail.value = response.data[0];
    }
  } catch (err) {
    console.error(err);
    error.value = 'Failed to load details. Please try again.';
  } finally {
    loading.value = false;
  }
};

// Lifecycle hooks
onMounted(() => {
  fetchDetail();
});
</script>

<style scoped>
.detail-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
}

.detail-header {
  margin-bottom: 2rem;
}

.detail-loading, .detail-error, .detail-not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 0;
  text-align: center;
}

.detail-loading p {
  margin-top: 1rem;
  color: var(--text-color-secondary);
}

.detail-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  background-color: var(--surface-0);
}

.detail-title h2 {
  margin: 0;
  font-size: 1.5rem;
  color: var(--text-color);
}

.detail-info {
  padding: 1rem 0;
}

.detail-item {
  display: flex;
  padding: 1rem;
  border-bottom: 1px solid var(--surface-200);
}

.detail-item:last-child {
  border-bottom: none;
}

.detail-item-label {
  width: 30%;
  font-weight: 600;
  color: var(--text-color-secondary);
}

.detail-item-value {
  width: 70%;
  word-break: break-word;
}

.detail-actions {
  display: flex;
  justify-content: flex-end;
  padding: 1rem;
}
</style>
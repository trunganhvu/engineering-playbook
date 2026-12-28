<template>
  <div class="list-container">
    <Card>
      <template #title>
        <div class="list-header">
          <h2>University Search</h2>
        </div>
      </template>
      
      <template #content>
        <TabView v-model:activeIndex="activeTab" @tab-change="handleTabChange">
          <!-- Tab 1 -->
          <TabPanel header="Search by Country">
            <div class="search-container">
              <span class="p-input-icon-left p-fluid">
                <i class="pi pi-search" />
                <InputText 
                  v-model="paramsT1.country" 
                  placeholder="Search by country..." 
                  class="p-inputtext-lg"
                />
              </span>
              
              <div class="search-actions">
                <Button 
                  label="Search" 
                  icon="pi pi-search" 
                  @click="getList(1)"
                  class="p-button-primary"
                />
                <Button 
                  label="Reset" 
                  icon="pi pi-refresh" 
                  @click="resetSearch(1)"
                  class="p-button-secondary"
                />
              </div>
            </div>
            
            <div class="results-container">
              <div v-if="loading1" class="loading-container">
                <ProgressSpinner />
                <p>Loading results...</p>
              </div>
              
              <div v-else-if="error1" class="error-container">
                <Message severity="error" :closable="false">{{ error1 }}</Message>
              </div>
              
              <div v-else>
                <DataTable 
                  :value="productsT1" 
                  :paginator="productsT1.length > 0" 
                  :rows="5"
                  :rowsPerPageOptions="[5, 10, 20]"
                  paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                  currentPageReportTemplate="{first} to {last} of {totalRecords}"
                  responsiveLayout="scroll"
                  stripedRows
                  class="p-datatable-sm"
                  v-model:filters="filters1"
                  filterDisplay="row"
                  :globalFilterFields="['name', 'country', 'web_pages', 'alpha_two_code']"
                  @sort="onSortTab1"
                  @row-click="viewDetail"
                  :rowHover="true"
                >
                  <template #empty>
                    <div class="empty-message">No universities found. Try a different search.</div>
                  </template>
                  
                  <Column field="name" header="Name" sortable>
                    <template #filter="{ filterModel, filterCallback }">
                      <InputText v-model="filterModel.value" @input="filterCallback()" placeholder="Search by name" class="p-column-filter" />
                    </template>
                  </Column>
                  
                  <Column field="country" header="Country" sortable>
                    <template #body="{ data }">
                      <Tag :value="data.country" severity="info" />
                    </template>
                  </Column>
                  
                  <Column field="web_pages" header="Website">
                    <template #body="{ data }">
                      <a :href="data.web_pages.split(',')[0]" target="_blank" class="website-link">
                        <i class="pi pi-external-link"></i>
                        Visit Website
                      </a>
                    </template>
                  </Column>
                  
                  <Column field="alpha_two_code" header="Code">
                    <template #body="{ data }">
                      <Badge :value="data.alpha_two_code" />
                    </template>
                  </Column>
                  
                  <Column header="Actions" style="width: 8rem">
                    <template #body="{ data }">
                      <Button 
                        icon="pi pi-info-circle" 
                        class="p-button-rounded p-button-info p-button-sm mr-2"
                        @click="viewDetailAction(data)"
                        tooltip="View Details"
                        tooltipOptions="{ position: 'top' }"
                      />
                    </template>
                  </Column>
                </DataTable>
              </div>
            </div>
          </TabPanel>
          
          <!-- Tab 2 -->
          <TabPanel header="Advanced Search">
            <div class="search-container">
              <div class="grid">
                <div class="col-12 md:col-6">
                  <div class="field">
                    <label for="country2">Country</label>
                    <InputText 
                      id="country2"
                      v-model="paramsT2.country" 
                      placeholder="Enter country name" 
                      class="p-inputtext-lg w-full"
                    />
                  </div>
                </div>
                
                <div class="col-12 md:col-6">
                  <div class="field">
                    <label for="name2">University Name</label>
                    <InputText 
                      id="name2"
                      v-model="paramsT2.name" 
                      placeholder="Enter university name" 
                      class="p-inputtext-lg w-full"
                    />
                  </div>
                </div>
              </div>
              
              <div class="search-actions">
                <Button 
                  label="Search" 
                  icon="pi pi-search" 
                  @click="getList(2)"
                  class="p-button-primary"
                />
                <Button 
                  label="Reset" 
                  icon="pi pi-refresh" 
                  @click="resetSearch(2)"
                  class="p-button-secondary"
                />
              </div>
            </div>
            
            <div class="results-container">
              <div v-if="loading2" class="loading-container">
                <ProgressSpinner />
                <p>Loading results...</p>
              </div>
              
              <div v-else-if="error2" class="error-container">
                <Message severity="error" :closable="false">{{ error2 }}</Message>
              </div>
              
              <div v-else>
                <DataView 
                  :value="productsT2" 
                  :layout="layout" 
                  :paginator="productsT2.length > 0" 
                  :rows="6"
                  paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                  currentPageReportTemplate="{first} to {last} of {totalRecords}"
                >
                  <template #header>
                    <div class="dataview-header">
                      <div>
                        <Dropdown 
                          v-model="sortField" 
                          :options="sortOptions" 
                          optionLabel="label" 
                          placeholder="Sort By" 
                          @change="onSortChange"
                        />
                      </div>
                      <div class="dataview-layout-options">
                        <Button 
                          icon="pi pi-th-large" 
                          @click="layout = 'grid'" 
                          :class="{'p-button-text': layout !== 'grid'}"
                        />
                        <Button 
                          icon="pi pi-bars" 
                          @click="layout = 'list'" 
                          :class="{'p-button-text': layout !== 'list'}"
                        />
                      </div>
                    </div>
                  </template>
                  
                  <template #empty>
                    <div class="empty-message">No universities found. Try a different search.</div>
                  </template>
                  
                  <template #list="slotProps">
                    <div class="col-12" @click="viewDetailAction(slotProps.data)">
                      <div class="university-list-item">
                        <div class="university-list-detail">
                          <div class="university-name">{{ slotProps.data.name }}</div>
                          <div class="university-description">
                            <Tag :value="slotProps.data.country" severity="info" class="mr-2" />
                            <Badge :value="slotProps.data.alpha_two_code" />
                          </div>
                          <div class="university-website">
                            <a :href="slotProps.data.web_pages.split(',')[0]" target="_blank" class="website-link">
                              <i class="pi pi-external-link"></i>
                              Visit Website
                            </a>
                          </div>
                        </div>
                        <div class="university-list-action">
                          <Button 
                            icon="pi pi-info-circle" 
                            label="View Details"
                            @click.stop="viewDetailAction(slotProps.data)"
                          />
                        </div>
                      </div>
                    </div>
                  </template>
                  
                  <template #grid="slotProps">
                    <div class="col-12 md:col-6 lg:col-4" @click="viewDetailAction(slotProps.data)">
                      <div class="university-grid-item">
                        <div class="university-grid-item-top">
                          <div class="university-name">{{ slotProps.data.name }}</div>
                          <Tag :value="slotProps.data.country" severity="info" />
                        </div>
                        <div class="university-grid-item-content">
                          <Badge :value="slotProps.data.alpha_two_code" class="mb-3" />
                          <a :href="slotProps.data.web_pages.split(',')[0]" target="_blank" class="website-link" @click.stop>
                            <i class="pi pi-external-link"></i>
                            Visit Website
                          </a>
                        </div>
                        <div class="university-grid-item-bottom">
                          <Button 
                            icon="pi pi-info-circle" 
                            label="View Details"
                            class="p-button-sm"
                            @click.stop="viewDetailAction(slotProps.data)"
                          />
                        </div>
                      </div>
                    </div>
                  </template>
                </DataView>
              </div>
            </div>
          </TabPanel>
        </TabView>
      </template>
    </Card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, computed } from "vue";
import { useRouter, useRoute } from 'vue-router';
import http from '../services/http-common.js';
import { debounce } from 'lodash';

// PrimeVue components
import Card from 'primevue/card';
import TabView from 'primevue/tabview';
import TabPanel from 'primevue/tabpanel';
import InputText from 'primevue/inputtext';
import Button from 'primevue/button';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import DataView from 'primevue/dataview';
import Dropdown from 'primevue/dropdown';
import Tag from 'primevue/tag';
import Badge from 'primevue/badge';
import ProgressSpinner from 'primevue/progressspinner';
import Message from 'primevue/message';

// Router
const router = useRouter();
const route = useRoute();

// Reactive state
const activeTab = ref(0);
const productsT1 = ref([]);
const productsT2 = ref([]);
const tab1SortField = ref("name");
const tab1SortOrder = ref(1);
const loading1 = ref(false);
const loading2 = ref(false);
const error1 = ref(null);
const error2 = ref(null);
const layout = ref('grid');
const sortField = ref(null);
const filters1 = ref({});

// DataView sort options
const sortOptions = ref([
  { label: 'Name: A to Z', value: 'name' },
  { label: 'Name: Z to A', value: '!name' },
  { label: 'Country: A to Z', value: 'country' },
  { label: 'Country: Z to A', value: '!country' },
  { label: 'Code: A to Z', value: 'alpha_two_code' },
  { label: 'Code: Z to A', value: '!alpha_two_code' }
]);

// Reactive form data
const paramsT1 = reactive({
  country: 'vietnam'
});

const paramsT2 = reactive({
  country: 'Laos',
  name: ''
});

// Methods
const getList = async (typeTab) => {
  if (typeTab === 1) {
    loading1.value = true;
    error1.value = null;
  } else {
    loading2.value = true;
    error2.value = null;
  }
  
  const searchObj = (typeTab === 1) ? paramsT1 : paramsT2;
  let queryString = Object.keys(searchObj)
    .filter(key => searchObj[key]) // Only include non-empty values
    .map(key => key + '=' + encodeURIComponent(searchObj[key]))
    .join('&');
  
  try {
    const response = await http.get('/search?' + queryString);
    if (response.data.length > 0) {
      if (typeTab === 1) {
        setResultTab1(response);
      } else if (typeTab === 2) {
        setResultTab2(response);
      }
    } else {
      if (typeTab === 1) {
        productsT1.value = [];
      } else if (typeTab === 2) {
        productsT2.value = [];
      }
    }
  } catch (e) {
    console.error(e);
    if (typeTab === 1) {
      error1.value = 'Failed to load data. Please try again.';
    } else {
      error2.value = 'Failed to load data. Please try again.';
    }
  } finally {
    if (typeTab === 1) {
      loading1.value = false;
    } else {
      loading2.value = false;
    }
  }
};

const onSortTab1 = (event) => {
  tab1SortField.value = event.sortField;
  tab1SortOrder.value = event.sortOrder;
  getList(1);
};

const onSortChange = () => {
  if (!sortField.value) return;
  
  const sortValue = sortField.value.value;
  if (sortValue.startsWith('!')) {
    // Sort descending
    productsT2.value.sort((a, b) => {
      const field = sortValue.substring(1);
      return b[field].localeCompare(a[field]);
    });
  } else {
    // Sort ascending
    productsT2.value.sort((a, b) => {
      return a[sortValue].localeCompare(b[sortValue]);
    });
  }
};

const setResultTab1 = (response) => {
  productsT1.value = response.data.map(item => ({
    name: item.name,
    country: item.country,
    web_pages: item.web_pages.join(", "),
    alpha_two_code: item.alpha_two_code
  }));
};

const setResultTab2 = (response) => {
  productsT2.value = response.data.map(item => ({
    name: item.name,
    country: item.country,
    web_pages: item.web_pages.join(", "),
    alpha_two_code: item.alpha_two_code
  }));
};

const resetSearch = (typeTab) => {
  if (typeTab === 1) {
    paramsT1.country = '';
    filters1.value = {};
    getList(1);
  } else {
    paramsT2.country = '';
    paramsT2.name = '';
    getList(2);
  }
};

const debouncedSearch = debounce(() => {
  getList(1);
}, 500);

const viewDetail = (rowData) => {
  router.push({
    name: 'detail',
    query: {
      country: rowData.data.country,
      name: rowData.data.name,
      tab: activeTab.value
    }
  });
};

const viewDetailAction = (data) => {
  router.push({
    name: 'detail',
    query: {
      country: data.country,
      name: data.name,
      tab: activeTab.value
    }
  });
};

const handleTabChange = (e) => {
  activeTab.value = e.index;
};

const setActiveTab = () => {
  activeTab.value = Number(route.query.tab) || 0;
};

// Watchers
watch(() => paramsT1.country, () => {
  debouncedSearch();
});

watch(() => activeTab.value, (newVal) => {
  if (newVal === 1 && productsT2.value.length === 0) {
    getList(2);
  }
});

// Lifecycle hooks
onMounted(() => {
  setActiveTab();
  getList(1);
});
</script>

<style scoped>
.list-container {
  padding: 1.5rem;
}

.list-header {
  text-align: center;
  margin-bottom: 1rem;
}

.list-header h2 {
  margin: 0;
  color: var(--text-color);
}

.search-container {
  margin-bottom: 2rem;
}

.search-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
}

.results-container {
  min-height: 300px;
}

.loading-container, .error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 0;
}

.loading-container p {
  margin-top: 1rem;
  color: var(--text-color-secondary);
}

.empty-message {
  text-align: center;
  padding: 2rem;
  color: var(--text-color-secondary);
}

.website-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--primary-color);
  text-decoration: none;
}

.website-link:hover {
  text-decoration: underline;
}

.dataview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.dataview-layout-options {
  display: flex;
  gap: 0.5rem;
}

/* List View Styles */
.university-list-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  border-bottom: 1px solid var(--surface-200);
  cursor: pointer;
  transition: background-color 0.2s;
}

.university-list-item:hover {
  background-color: var(--surface-100);
}

.university-list-detail {
  flex: 1;
}

.university-name {
  font-weight: 600;
  font-size: 1.1rem;
  margin-bottom: 0.5rem;
}

.university-description {
  margin-bottom: 0.5rem;
}

.university-website {
  margin-top: 0.5rem;
}

/* Grid View Styles */
.university-grid-item {
  background-color: var(--surface-0);
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  padding: 1.5rem;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.university-grid-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.university-grid-item-top {
  margin-bottom: 1rem;
}

.university-grid-item-content {
  flex: 1;
  margin-bottom: 1rem;
}

.university-grid-item-bottom {
  text-align: center;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .search-actions {
    flex-direction: column;
  }
  
  .university-list-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .university-list-action {
    margin-top: 1rem;
    align-self: flex-end;
  }
}
</style>
<script setup>
import { ref, onMounted } from 'vue'
import api from '../services/api'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Card from 'primevue/card'

const books = ref([])
const loading = ref(true)
const error = ref(null)

const fetchBooks = async () => {
  try {
    loading.value = true
    const response = await api.get('/api/books')
    books.value = response.data
  } catch (err) {
    console.error('Error fetching books:', err)
    error.value = 'Không thể tải danh sách sách. Vui lòng thử lại sau.'
  } finally {
    loading.value = false
  }
}

const viewBookDetails = (book) => {
  const message = `
    Chi tiết sách:
    - Tiêu đề: ${book.title}
    - Tác giả: ${book.author}
    - Năm xuất bản: ${book.year}
    - Thể loại: ${book.genre}
    - Số trang: ${book.pages}
  `
  alert(message)
}

onMounted(() => {
  fetchBooks()
})
</script>

<template>
  <div class="home-container">
    <Card>
      <template #title>
        Danh sách sách
      </template>
      <template #content>
        <div v-if="loading" class="loading-container">
          <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
          <p>Đang tải dữ liệu...</p>
        </div>
        
        <div v-else-if="error" class="error-container">
          <p>{{ error }}</p>
          <Button label="Thử lại" icon="pi pi-refresh" @click="fetchBooks" />
        </div>
        
        <div v-else>
          <DataTable :value="books" stripedRows paginator :rows="5" 
                    paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                    :rowsPerPageOptions="[5, 10, 25]" currentPageReportTemplate="Hiển thị {first} đến {last} của {totalRecords} sách"
                    responsiveLayout="scroll">
            <Column field="id" header="ID" sortable style="width: 5%"></Column>
            <Column field="title" header="Tiêu đề" sortable style="width: 25%"></Column>
            <Column field="author" header="Tác giả" sortable style="width: 20%"></Column>
            <Column field="year" header="Năm xuất bản" sortable style="width: 15%"></Column>
            <Column field="genre" header="Thể loại" sortable style="width: 15%"></Column>
            <Column field="pages" header="Số trang" sortable style="width: 10%"></Column>
            <Column header="Thao tác" style="width: 10%">
              <template #body="slotProps">
                <Button icon="pi pi-eye" class="p-button-rounded p-button-info p-button-sm" 
                        @click="viewBookDetails(slotProps.data)" />
              </template>
            </Column>
          </DataTable>
        </div>
      </template>
    </Card>
  </div>
</template>

<style scoped>
.home-container {
  padding: 1rem;
}

.loading-container, .error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  text-align: center;
}

.loading-container i {
  margin-bottom: 1rem;
}

.error-container p {
  color: var(--red-500);
  margin-bottom: 1rem;
}
</style>

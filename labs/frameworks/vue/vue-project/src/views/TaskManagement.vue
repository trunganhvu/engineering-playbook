<template>
  <AppLayout>
    <div class="task-management">
      <div class="page-header">
        <h1>Task Management</h1>
        <Button 
          label="Add Task" 
          icon="pi pi-plus" 
          @click="showAddDialog = true"
        />
      </div>

      <!-- Task List -->
      <Card>
        <template #content>
          <DataTable 
            :value="tasks" 
            :loading="loading"
            paginator 
            :rows="10"
            :rowsPerPageOptions="[5, 10, 20, 50]"
            filterDisplay="menu"
            :globalFilterFields="['title', 'description', 'assignee', 'status']"
            v-model:filters="filters"
            v-model:selection="selectedTasks"
            selectionMode="multiple"
            dataKey="id"
            :resizableColumns="true"
            columnResizeMode="expand"
            showGridlines
            stripedRows
            class="p-datatable-sm"
          >
            <template #header>
              <div class="table-header">
                <h3>Tasks</h3>
                <span class="p-input-icon-left">
                  <i class="pi pi-search" />
                  <InputText v-model="filters['global'].value" placeholder="Search tasks..." />
                </span>
              </div>
            </template>

            <Column field="title" header="Title" sortable>
              <template #body="{ data }">
                <div class="task-title">
                  <span>{{ data.title }}</span>
                </div>
              </template>
            </Column>

            <Column field="description" header="Description" sortable>
              <template #body="{ data }">
                <div class="task-description">
                  {{ data.description.length > 50 ? data.description.substring(0, 50) + '...' : data.description }}
                </div>
              </template>
            </Column>
            
            <Column field="assignee" header="Assignee" sortable>
              <template #body="{ data }">
                <div class="assignee-info">
                  <Avatar :label="data.assignee.charAt(0).toUpperCase()" size="small" />
                  <span>{{ data.assignee }}</span>
                </div>
              </template>
            </Column>

            <Column field="status" header="Status" sortable>
              <template #body="{ data }">
                <Tag :value="data.status" :severity="getStatusSeverity(data.status)" />
              </template>
            </Column>

            <Column field="dueDate" header="Due Date" sortable>
              <template #body="{ data }">
                <div :class="['due-date', isOverdue(data.dueDate) ? 'overdue' : '']">
                  {{ formatDate(data.dueDate) }}
                </div>
              </template>
            </Column>

            <Column field="priority" header="Priority" sortable>
              <template #body="{ data }">
                <Tag :value="data.priority" :severity="getPrioritySeverity(data.priority)" />
              </template>
            </Column>

            <Column header="Actions" :exportable="false" style="min-width:8rem">
              <template #body="{ data }">
                <div class="action-buttons">
                  <Button 
                    icon="pi pi-pencil" 
                    class="p-button-rounded p-button-success p-button-text" 
                    @click="editTask(data)"
                    v-tooltip.top="'Edit Task'"
                  />
                  <Button 
                    icon="pi pi-trash" 
                    class="p-button-rounded p-button-danger p-button-text" 
                    @click="confirmDeleteTask(data)"
                    v-tooltip.top="'Delete Task'"
                  />
                </div>
              </template>
            </Column>
          </DataTable>
        </template>
      </Card>

      <!-- Add/Edit Task Dialog -->
      <Dialog 
        v-model:visible="showAddDialog" 
        :header="editingTask ? 'Edit Task' : 'Add Task'"
        modal 
        class="p-fluid"
        :style="{ width: '550px' }"
      >
        <div class="form-grid">
          <div class="form-field">
            <label for="title">Title</label>
            <InputText 
              id="title" 
              v-model="taskForm.title" 
              required 
              autofocus 
              :class="{ 'p-invalid': submitted && !taskForm.title }"
            />
            <small v-if="submitted && !taskForm.title" class="p-error">Title is required.</small>
          </div>

          <div class="form-field">
            <label for="description">Description</label>
            <Textarea 
              id="description" 
              v-model="taskForm.description" 
              rows="3" 
              autoResize
              :class="{ 'p-invalid': submitted && !taskForm.description }"
            />
            <small v-if="submitted && !taskForm.description" class="p-error">Description is required.</small>
          </div>

          <div class="form-field">
            <label for="assignee">Assignee</label>
            <Dropdown
              id="assignee"
              v-model="taskForm.assignee"
              :options="users"
              optionLabel="username"
              optionValue="username"
              placeholder="Select an assignee"
              :class="{ 'p-invalid': submitted && !taskForm.assignee }"
            />
            <small v-if="submitted && !taskForm.assignee" class="p-error">Assignee is required.</small>
          </div>

          <div class="form-field">
            <label for="status">Status</label>
            <Dropdown
              id="status"
              v-model="taskForm.status"
              :options="taskStatuses"
              optionLabel="label"
              optionValue="value"
              placeholder="Select a status"
              :class="{ 'p-invalid': submitted && !taskForm.status }"
            />
            <small v-if="submitted && !taskForm.status" class="p-error">Status is required.</small>
          </div>

          <div class="form-field">
            <label for="priority">Priority</label>
            <SelectButton 
              id="priority"
              v-model="taskForm.priority" 
              :options="priorities" 
              optionLabel="label" 
              optionValue="value"
            />
          </div>

          <div class="form-field">
            <label for="dueDate">Due Date</label>
            <Calendar 
              id="dueDate" 
              v-model="taskForm.dueDate" 
              dateFormat="dd/mm/yy"
              showIcon
              :class="{ 'p-invalid': submitted && !taskForm.dueDate }"
            />
            <small v-if="submitted && !taskForm.dueDate" class="p-error">Due date is required.</small>
          </div>
        </div>

        <template #footer>
          <Button 
            label="Cancel" 
            icon="pi pi-times" 
            @click="showAddDialog = false" 
            class="p-button-text"
          />
          <Button 
            label="Save" 
            icon="pi pi-check" 
            @click="saveTask" 
            :loading="saving"
          />
        </template>
      </Dialog>

      <!-- Delete Confirmation -->
      <ConfirmDialog></ConfirmDialog>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useUserStore } from '../stores/user'
import { useTaskStore } from '../stores/task'
import AppLayout from '../components/layout/AppLayout.vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import Dropdown from 'primevue/dropdown'
import Calendar from 'primevue/calendar'
import SelectButton from 'primevue/selectbutton'
import Tag from 'primevue/tag'
import Avatar from 'primevue/avatar'
import ConfirmDialog from 'primevue/confirmdialog'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'

const authStore = useAuthStore()
const userStore = useUserStore()
const taskStore = useTaskStore()
const confirm = useConfirm()
const toast = useToast()

const currentUser = computed(() => authStore.currentUser)
const tasks = ref([])
const users = ref([])
const loading = ref(true)
const saving = ref(false)
const showAddDialog = ref(false)
const submitted = ref(false)
const editingTask = ref(null)
const selectedTasks = ref([])

const filters = ref({
  global: { value: null, matchMode: 'contains' }
})

const taskForm = reactive({
  id: null,
  title: '',
  description: '',
  assignee: '',
  status: '',
  priority: 'medium',
  dueDate: null
})

const taskStatuses = computed(() => taskStore.taskStatuses)

const priorities = [
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' }
]

const getStatusSeverity = (status) => {
  switch (status) {
    case 'todo':
      return 'info'
    case 'in_progress':
      return 'warning'
    case 'review':
      return 'help'
    case 'done':
      return 'success'
    default:
      return 'info'
  }
}

const getPrioritySeverity = (priority) => {
  switch (priority) {
    case 'high':
      return 'danger'
    case 'medium':
      return 'warning'
    case 'low':
      return 'info'
    default:
      return 'info'
  }
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const isOverdue = (dateString) => {
  const dueDate = new Date(dateString)
  const today = new Date()
  return dueDate < today
}

const resetForm = () => {
  taskForm.id = null
  taskForm.title = ''
  taskForm.description = ''
  taskForm.assignee = ''
  taskForm.status = ''
  taskForm.priority = 'medium'
  taskForm.dueDate = null
  submitted.value = false
  editingTask.value = null
}

const editTask = (task) => {
  editingTask.value = task
  taskForm.id = task.id
  taskForm.title = task.title
  taskForm.description = task.description
  taskForm.assignee = task.assignee
  taskForm.status = task.status
  taskForm.priority = task.priority
  taskForm.dueDate = new Date(task.dueDate)
  showAddDialog.value = true
}

const saveTask = async () => {
  submitted.value = true

  // Validate required fields
  if (!taskForm.title || !taskForm.description || !taskForm.assignee || 
      !taskForm.status || !taskForm.dueDate) {
    return
  }

  saving.value = true

  try {
    if (editingTask.value) {
      await taskStore.updateTask(taskForm.id, {
        title: taskForm.title,
        description: taskForm.description,
        assignee: taskForm.assignee,
        status: taskForm.status,
        priority: taskForm.priority,
        dueDate: taskForm.dueDate
      })
      toast.add({ severity: 'success', summary: 'Success', detail: 'Task updated successfully', life: 3000 })
    } else {
      await taskStore.createTask({
        title: taskForm.title,
        description: taskForm.description,
        assignee: taskForm.assignee,
        status: taskForm.status,
        priority: taskForm.priority,
        dueDate: taskForm.dueDate
      })
      toast.add({ severity: 'success', summary: 'Success', detail: 'Task created successfully', life: 3000 })
    }
    
    showAddDialog.value = false
    await loadTasks()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.message, life: 3000 })
  } finally {
    saving.value = false
  }
}

const confirmDeleteTask = (task) => {
  confirm.require({
    message: `Are you sure you want to delete the task "${task.title}"?`,
    header: 'Delete Confirmation',
    icon: 'pi pi-exclamation-triangle',
    acceptClass: 'p-button-danger',
    accept: () => deleteTask(task),
    reject: () => {}
  })
}

const deleteTask = async (task) => {
  try {
    await taskStore.deleteTask(task.id)
    toast.add({ severity: 'success', summary: 'Success', detail: 'Task deleted successfully', life: 3000 })
    await loadTasks()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.message, life: 3000 })
  }
}

const loadTasks = async () => {
  loading.value = true
  try {
    tasks.value = await taskStore.loadTasks()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load tasks', life: 3000 })
  } finally {
    loading.value = false
  }
}

const loadUsers = async () => {
  try {
    users.value = await userStore.loadUsers()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load users', life: 3000 })
  }
}

onMounted(async () => {
  await Promise.all([loadTasks(), loadUsers()])
})
</script>

<style scoped>
.task-management {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-header h1 {
  margin: 0;
  color: var(--text-primary);
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.table-header h3 {
  margin: 0;
  color: var(--text-primary);
}

.task-title {
  font-weight: 500;
}

.task-description {
  color: var(--text-secondary);
}

.assignee-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.due-date.overdue {
  color: var(--danger-color);
  font-weight: 500;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
  justify-content: center;
}

.form-grid {
  display: grid;
  gap: 1.5rem;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-field label {
  font-weight: 500;
  color: var(--text-primary);
}
</style> 
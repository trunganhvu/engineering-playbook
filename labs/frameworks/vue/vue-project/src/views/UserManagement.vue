<template>
  <AppLayout>
    <div class="user-management">
      <div class="page-header">
        <h1>User Management</h1>
        <Button 
          label="Add User" 
          icon="pi pi-plus" 
          @click="showAddDialog = true"
          v-if="currentUser?.role === 'admin'"
        />
      </div>

      <!-- User List -->
      <Card>
        <template #content>
          <DataTable 
            :value="users" 
            :loading="loading"
            paginator 
            :rows="10"
            :rowsPerPageOptions="[5, 10, 20, 50]"
            filterDisplay="menu"
            :globalFilterFields="['username', 'email', 'role']"
            v-model:filters="filters"
            v-model:selection="selectedUsers"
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
                <h3>Users</h3>
                <span class="p-input-icon-left">
                  <i class="pi pi-search" />
                  <InputText v-model="filters['global'].value" placeholder="Search users..." />
                </span>
              </div>
            </template>

            <Column field="username" header="Username" sortable>
              <template #body="{ data }">
                <div class="user-info">
                  <Avatar :label="data.username.charAt(0).toUpperCase()" size="normal" />
                  <span>{{ data.username }}</span>
                </div>
              </template>
            </Column>

            <Column field="email" header="Email" sortable />
            
            <Column field="role" header="Role" sortable>
              <template #body="{ data }">
                <Tag :value="data.role" :severity="getRoleSeverity(data.role)" />
              </template>
            </Column>

            <Column field="status" header="Status" sortable>
              <template #body="{ data }">
                <Tag 
                  :value="data.status" 
                  :severity="data.status === 'active' ? 'success' : 'danger'" 
                />
              </template>
            </Column>

            <Column field="createdAt" header="Created" sortable>
              <template #body="{ data }">
                {{ formatDate(data.createdAt) }}
              </template>
            </Column>

            <Column header="Actions" :exportable="false" style="min-width:8rem">
              <template #body="{ data }">
                <div class="action-buttons">
                  <Button 
                    icon="pi pi-pencil" 
                    class="p-button-rounded p-button-success p-button-text" 
                    @click="editUser(data)"
                    v-tooltip.top="'Edit User'"
                  />
                  <Button 
                    icon="pi pi-trash" 
                    class="p-button-rounded p-button-danger p-button-text" 
                    @click="confirmDeleteUser(data)"
                    v-tooltip.top="'Delete User'"
                    v-if="currentUser?.role === 'admin'"
                  />
                </div>
              </template>
            </Column>
          </DataTable>
        </template>
      </Card>

      <!-- Add/Edit User Dialog -->
      <Dialog 
        v-model:visible="showAddDialog" 
        :header="editingUser ? 'Edit User' : 'Add User'"
        modal 
        class="p-fluid"
        :style="{ width: '450px' }"
      >
        <div class="form-grid">
          <div class="form-field">
            <label for="username">Username</label>
            <InputText 
              id="username" 
              v-model="userForm.username" 
              required 
              autofocus 
              :class="{ 'p-invalid': submitted && !userForm.username }"
            />
            <small v-if="submitted && !userForm.username" class="p-error">Username is required.</small>
          </div>

          <div class="form-field">
            <label for="email">Email</label>
            <InputText 
              id="email" 
              v-model="userForm.email" 
              required 
              type="email"
              :class="{ 'p-invalid': submitted && !userForm.email }"
            />
            <small v-if="submitted && !userForm.email" class="p-error">Email is required.</small>
          </div>

          <div class="form-field">
            <label for="role">Role</label>
            <Dropdown
              id="role"
              v-model="userForm.role"
              :options="roles"
              optionLabel="label"
              optionValue="value"
              placeholder="Select a role"
              :class="{ 'p-invalid': submitted && !userForm.role }"
            />
            <small v-if="submitted && !userForm.role" class="p-error">Role is required.</small>
          </div>

          <div class="form-field" v-if="!editingUser">
            <label for="password">Password</label>
            <Password 
              id="password" 
              v-model="userForm.password" 
              required
              :class="{ 'p-invalid': submitted && !userForm.password }"
              :feedback="false"
            />
            <small v-if="submitted && !userForm.password" class="p-error">Password is required.</small>
          </div>

          <div class="form-field">
            <label for="status">Status</label>
            <SelectButton 
              id="status"
              v-model="userForm.status" 
              :options="statusOptions" 
              optionLabel="label" 
              optionValue="value"
            />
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
            @click="saveUser" 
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
import AppLayout from '../components/layout/AppLayout.vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Dropdown from 'primevue/dropdown'
import Password from 'primevue/password'
import SelectButton from 'primevue/selectbutton'
import Tag from 'primevue/tag'
import Avatar from 'primevue/avatar'
import ConfirmDialog from 'primevue/confirmdialog'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'

const authStore = useAuthStore()
const userStore = useUserStore()
const confirm = useConfirm()
const toast = useToast()

const currentUser = computed(() => authStore.currentUser)
const users = ref([])
const loading = ref(true)
const saving = ref(false)
const showAddDialog = ref(false)
const submitted = ref(false)
const editingUser = ref(null)
const selectedUsers = ref([])

const filters = ref({
  global: { value: null, matchMode: 'contains' }
})

const userForm = reactive({
  id: null,
  username: '',
  email: '',
  password: '',
  role: '',
  status: 'active'
})

const roles = [
  { label: 'Admin', value: 'admin' },
  { label: 'Lead', value: 'lead' },
  { label: 'User', value: 'user' }
]

const statusOptions = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' }
]

const getRoleSeverity = (role) => {
  switch (role) {
    case 'admin':
      return 'danger'
    case 'lead':
      return 'warning'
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

const resetForm = () => {
  userForm.id = null
  userForm.username = ''
  userForm.email = ''
  userForm.password = ''
  userForm.role = ''
  userForm.status = 'active'
  submitted.value = false
  editingUser.value = null
}

const openNewUser = () => {
  resetForm()
  showAddDialog.value = true
}

const editUser = (user) => {
  editingUser.value = user
  userForm.id = user.id
  userForm.username = user.username
  userForm.email = user.email
  userForm.role = user.role
  userForm.status = user.status
  showAddDialog.value = true
}

const saveUser = async () => {
  submitted.value = true

  // Validate required fields
  if (!userForm.username || !userForm.email || !userForm.role || 
      (!editingUser.value && !userForm.password)) {
    return
  }

  saving.value = true

  try {
    if (editingUser.value) {
      await userStore.updateUser(userForm.id, {
        username: userForm.username,
        email: userForm.email,
        role: userForm.role,
        status: userForm.status
      })
      toast.add({ severity: 'success', summary: 'Success', detail: 'User updated successfully', life: 3000 })
    } else {
      await userStore.createUser({
        username: userForm.username,
        email: userForm.email,
        password: userForm.password,
        role: userForm.role,
        status: userForm.status
      })
      toast.add({ severity: 'success', summary: 'Success', detail: 'User created successfully', life: 3000 })
    }
    
    showAddDialog.value = false
    await loadUsers()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.message, life: 3000 })
  } finally {
    saving.value = false
  }
}

const confirmDeleteUser = (user) => {
  confirm.require({
    message: `Are you sure you want to delete ${user.username}?`,
    header: 'Delete Confirmation',
    icon: 'pi pi-exclamation-triangle',
    acceptClass: 'p-button-danger',
    accept: () => deleteUser(user),
    reject: () => {}
  })
}

const deleteUser = async (user) => {
  try {
    await userStore.deleteUser(user.id)
    toast.add({ severity: 'success', summary: 'Success', detail: 'User deleted successfully', life: 3000 })
    await loadUsers()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.message, life: 3000 })
  }
}

const loadUsers = async () => {
  loading.value = true
  try {
    users.value = await userStore.loadUsers()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load users', life: 3000 })
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await loadUsers()
})
</script>

<style scoped>
.user-management {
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

.user-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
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
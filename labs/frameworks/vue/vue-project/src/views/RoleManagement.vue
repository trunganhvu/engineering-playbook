<template>
  <AppLayout>
    <div class="role-management">
      <div class="page-header">
        <h1>Role Management</h1>
        <Button 
          label="Add Role" 
          icon="pi pi-plus" 
          @click="showAddDialog = true"
        />
      </div>

      <!-- Role List -->
      <Card>
        <template #content>
          <DataTable 
            :value="roles" 
            :loading="loading"
            paginator 
            :rows="10"
            :rowsPerPageOptions="[5, 10, 20]"
            filterDisplay="menu"
            :globalFilterFields="['name', 'description']"
            v-model:filters="filters"
            dataKey="id"
            :resizableColumns="true"
            columnResizeMode="expand"
            showGridlines
            stripedRows
            class="p-datatable-sm"
          >
            <template #header>
              <div class="table-header">
                <h3>Roles</h3>
                <span class="p-input-icon-left">
                  <i class="pi pi-search" />
                  <InputText v-model="filters['global'].value" placeholder="Search roles..." />
                </span>
              </div>
            </template>

            <Column field="name" header="Role Name" sortable>
              <template #body="{ data }">
                <div class="role-name">
                  <i class="pi pi-shield mr-2"></i>
                  <span>{{ data.name }}</span>
                </div>
              </template>
            </Column>

            <Column field="description" header="Description" sortable />
            
            <Column field="permissions" header="Permissions" sortable>
              <template #body="{ data }">
                <div class="permissions-list">
                  <Chip 
                    v-for="permission in data.permissions.slice(0, 3)" 
                    :key="permission" 
                    :label="permission" 
                    class="permission-chip"
                  />
                  <Chip 
                    v-if="data.permissions.length > 3" 
                    :label="`+${data.permissions.length - 3} more`" 
                    class="more-chip"
                  />
                </div>
              </template>
            </Column>

            <Column field="userCount" header="Users" sortable>
              <template #body="{ data }">
                <Badge :value="data.userCount" severity="info" />
              </template>
            </Column>

            <Column header="Actions" :exportable="false" style="min-width:8rem">
              <template #body="{ data }">
                <div class="action-buttons">
                  <Button 
                    icon="pi pi-pencil" 
                    class="p-button-rounded p-button-success p-button-text" 
                    @click="editRole(data)"
                    v-tooltip.top="'Edit Role'"
                  />
                  <Button 
                    icon="pi pi-trash" 
                    class="p-button-rounded p-button-danger p-button-text" 
                    @click="confirmDeleteRole(data)"
                    v-tooltip.top="'Delete Role'"
                    :disabled="data.name === 'admin'"
                  />
                </div>
              </template>
            </Column>
          </DataTable>
        </template>
      </Card>

      <!-- Add/Edit Role Dialog -->
      <Dialog 
        v-model:visible="showAddDialog" 
        :header="editingRole ? 'Edit Role' : 'Add Role'"
        modal 
        class="p-fluid"
        :style="{ width: '500px' }"
      >
        <div class="form-grid">
          <div class="form-field">
            <label for="name">Role Name</label>
            <InputText 
              id="name" 
              v-model="roleForm.name" 
              required 
              autofocus 
              :class="{ 'p-invalid': submitted && !roleForm.name }"
              :disabled="editingRole && editingRole.name === 'admin'"
            />
            <small v-if="submitted && !roleForm.name" class="p-error">Role name is required.</small>
          </div>

          <div class="form-field">
            <label for="description">Description</label>
            <Textarea 
              id="description" 
              v-model="roleForm.description" 
              rows="3" 
              autoResize
              :class="{ 'p-invalid': submitted && !roleForm.description }"
            />
            <small v-if="submitted && !roleForm.description" class="p-error">Description is required.</small>
          </div>

          <div class="form-field">
            <label for="permissions">Permissions</label>
            <MultiSelect
              id="permissions"
              v-model="roleForm.permissions"
              :options="availablePermissions"
              optionLabel="name"
              optionValue="value"
              placeholder="Select permissions"
              :class="{ 'p-invalid': submitted && roleForm.permissions.length === 0 }"
              display="chip"
            />
            <small v-if="submitted && roleForm.permissions.length === 0" class="p-error">At least one permission is required.</small>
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
            @click="saveRole" 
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
import { ref, reactive, onMounted } from 'vue'
import { useUserStore } from '../stores/user'
import AppLayout from '../components/layout/AppLayout.vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import MultiSelect from 'primevue/multiselect'
import Chip from 'primevue/chip'
import Badge from 'primevue/badge'
import ConfirmDialog from 'primevue/confirmdialog'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'

const userStore = useUserStore()
const confirm = useConfirm()
const toast = useToast()

const roles = ref([])
const loading = ref(true)
const saving = ref(false)
const showAddDialog = ref(false)
const submitted = ref(false)
const editingRole = ref(null)

const filters = ref({
  global: { value: null, matchMode: 'contains' }
})

const roleForm = reactive({
  id: null,
  name: '',
  description: '',
  permissions: []
})

const availablePermissions = [
  { name: 'View Dashboard', value: 'view_dashboard' },
  { name: 'Manage Users', value: 'manage_users' },
  { name: 'View Users', value: 'view_users' },
  { name: 'Manage Tasks', value: 'manage_tasks' },
  { name: 'View Tasks', value: 'view_tasks' },
  { name: 'Manage Roles', value: 'manage_roles' },
  { name: 'View Roles', value: 'view_roles' },
  { name: 'Manage Menus', value: 'manage_menus' },
  { name: 'View Menus', value: 'view_menus' },
  { name: 'System Settings', value: 'system_settings' }
]

const resetForm = () => {
  roleForm.id = null
  roleForm.name = ''
  roleForm.description = ''
  roleForm.permissions = []
  submitted.value = false
  editingRole.value = null
}

const editRole = (role) => {
  editingRole.value = role
  roleForm.id = role.id
  roleForm.name = role.name
  roleForm.description = role.description
  roleForm.permissions = [...role.permissions]
  showAddDialog.value = true
}

const saveRole = async () => {
  submitted.value = true

  // Validate required fields
  if (!roleForm.name || !roleForm.description || roleForm.permissions.length === 0) {
    return
  }

  saving.value = true

  try {
    if (editingRole.value) {
      // In a real app, this would call an API to update the role
      const roleIndex = roles.value.findIndex(r => r.id === roleForm.id)
      if (roleIndex !== -1) {
        roles.value[roleIndex] = {
          ...roles.value[roleIndex],
          name: roleForm.name,
          description: roleForm.description,
          permissions: [...roleForm.permissions]
        }
      }
      toast.add({ severity: 'success', summary: 'Success', detail: 'Role updated successfully', life: 3000 })
    } else {
      // In a real app, this would call an API to create the role
      const newRole = {
        id: Date.now(),
        name: roleForm.name,
        description: roleForm.description,
        permissions: [...roleForm.permissions],
        userCount: 0
      }
      roles.value.push(newRole)
      toast.add({ severity: 'success', summary: 'Success', detail: 'Role created successfully', life: 3000 })
    }
    
    showAddDialog.value = false
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.message, life: 3000 })
  } finally {
    saving.value = false
  }
}

const confirmDeleteRole = (role) => {
  if (role.name === 'admin') {
    toast.add({ 
      severity: 'error', 
      summary: 'Error', 
      detail: 'The admin role cannot be deleted', 
      life: 3000 
    })
    return
  }

  confirm.require({
    message: `Are you sure you want to delete the role "${role.name}"?`,
    header: 'Delete Confirmation',
    icon: 'pi pi-exclamation-triangle',
    acceptClass: 'p-button-danger',
    accept: () => deleteRole(role),
    reject: () => {}
  })
}

const deleteRole = (role) => {
  // In a real app, this would call an API to delete the role
  roles.value = roles.value.filter(r => r.id !== role.id)
  toast.add({ severity: 'success', summary: 'Success', detail: 'Role deleted successfully', life: 3000 })
}

const loadRoles = async () => {
  loading.value = true
  try {
    // In a real app, this would call an API to get roles
    // For demo purposes, we'll use mock data
    setTimeout(() => {
      roles.value = [
        {
          id: 1,
          name: 'admin',
          description: 'Administrator with full access to all features',
          permissions: ['view_dashboard', 'manage_users', 'view_users', 'manage_tasks', 'view_tasks', 
                      'manage_roles', 'view_roles', 'manage_menus', 'view_menus', 'system_settings'],
          userCount: 3
        },
        {
          id: 2,
          name: 'lead',
          description: 'Team lead with access to user and task management',
          permissions: ['view_dashboard', 'view_users', 'manage_tasks', 'view_tasks'],
          userCount: 5
        },
        {
          id: 3,
          name: 'user',
          description: 'Regular user with limited access',
          permissions: ['view_dashboard', 'view_tasks'],
          userCount: 12
        }
      ]
      loading.value = false
    }, 500)
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load roles', life: 3000 })
    loading.value = false
  }
}

onMounted(() => {
  loadRoles()
})
</script>

<style scoped>
.role-management {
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

.role-name {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 500;
}

.permissions-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
}

.permission-chip {
  background-color: var(--primary-color);
  color: white;
  font-size: 0.8rem;
}

.more-chip {
  background-color: var(--secondary-color);
  color: white;
  font-size: 0.8rem;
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

.mr-2 {
  margin-right: 0.5rem;
}
</style> 
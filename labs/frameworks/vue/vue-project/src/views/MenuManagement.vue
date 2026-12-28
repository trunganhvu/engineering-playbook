<template>
  <AppLayout>
    <div class="menu-management">
      <div class="page-header">
        <h1>Menu Management</h1>
        <Button 
          label="Add Menu Item" 
          icon="pi pi-plus" 
          @click="showAddDialog = true"
        />
      </div>

      <div class="menu-content">
        <div class="menu-tree-panel">
          <Card>
            <template #title>
              <h3>Menu Structure</h3>
            </template>
            <template #content>
              <Tree 
                :value="menuTree" 
                selectionMode="single" 
                v-model:selectionKeys="selectedMenuKey"
                @node-select="onMenuSelect"
                class="menu-tree"
              >
                <template #default="{ node }">
                  <div class="menu-tree-node">
                    <i :class="node.data.icon" class="menu-icon"></i>
                    <span>{{ node.data.label }}</span>
                    <Tag 
                      v-if="node.data.roles && node.data.roles.length" 
                      :value="node.data.roles.join(', ')" 
                      class="menu-roles-tag"
                    />
                  </div>
                </template>
              </Tree>
            </template>
          </Card>
        </div>

        <div class="menu-details-panel">
          <Card v-if="selectedMenu">
            <template #title>
              <div class="menu-details-header">
                <h3>Menu Details</h3>
                <div class="menu-actions">
                  <Button 
                    icon="pi pi-pencil" 
                    class="p-button-rounded p-button-success p-button-text" 
                    @click="editMenu(selectedMenu)"
                    v-tooltip.top="'Edit Menu'"
                  />
                  <Button 
                    icon="pi pi-trash" 
                    class="p-button-rounded p-button-danger p-button-text" 
                    @click="confirmDeleteMenu(selectedMenu)"
                    v-tooltip.top="'Delete Menu'"
                  />
                </div>
              </div>
            </template>
            <template #content>
              <div class="menu-details">
                <div class="detail-item">
                  <div class="detail-label">Label:</div>
                  <div class="detail-value">{{ selectedMenu.label }}</div>
                </div>
                <div class="detail-item">
                  <div class="detail-label">Path:</div>
                  <div class="detail-value">{{ selectedMenu.path }}</div>
                </div>
                <div class="detail-item">
                  <div class="detail-label">Icon:</div>
                  <div class="detail-value">
                    <i :class="selectedMenu.icon" class="menu-icon"></i>
                    <span>{{ selectedMenu.icon }}</span>
                  </div>
                </div>
                <div class="detail-item">
                  <div class="detail-label">Roles:</div>
                  <div class="detail-value">
                    <Tag 
                      v-for="role in selectedMenu.roles" 
                      :key="role" 
                      :value="role" 
                      class="role-tag"
                    />
                    <span v-if="!selectedMenu.roles || !selectedMenu.roles.length" class="no-roles">
                      No specific roles (visible to all)
                    </span>
                  </div>
                </div>
                <div class="detail-item">
                  <div class="detail-label">Order:</div>
                  <div class="detail-value">{{ selectedMenu.order }}</div>
                </div>
                <div class="detail-item">
                  <div class="detail-label">Parent:</div>
                  <div class="detail-value">{{ getParentName(selectedMenu) }}</div>
                </div>
                <div class="detail-item">
                  <div class="detail-label">Status:</div>
                  <div class="detail-value">
                    <Tag 
                      :value="selectedMenu.visible ? 'Visible' : 'Hidden'" 
                      :severity="selectedMenu.visible ? 'success' : 'warning'"
                    />
                  </div>
                </div>
              </div>
            </template>
          </Card>
          <Card v-else class="empty-details">
            <template #content>
              <div class="empty-message">
                <i class="pi pi-info-circle"></i>
                <p>Select a menu item to view details</p>
              </div>
            </template>
          </Card>
        </div>
      </div>

      <!-- Add/Edit Menu Dialog -->
      <Dialog 
        v-model:visible="showAddDialog" 
        :header="editingMenu ? 'Edit Menu Item' : 'Add Menu Item'"
        modal 
        class="p-fluid"
        :style="{ width: '500px' }"
      >
        <div class="form-grid">
          <div class="form-field">
            <label for="label">Label</label>
            <InputText 
              id="label" 
              v-model="menuForm.label" 
              required 
              autofocus 
              :class="{ 'p-invalid': submitted && !menuForm.label }"
            />
            <small v-if="submitted && !menuForm.label" class="p-error">Label is required.</small>
          </div>

          <div class="form-field">
            <label for="path">Path</label>
            <InputText 
              id="path" 
              v-model="menuForm.path" 
              required 
              :class="{ 'p-invalid': submitted && !menuForm.path }"
            />
            <small v-if="submitted && !menuForm.path" class="p-error">Path is required.</small>
          </div>

          <div class="form-field">
            <label for="icon">Icon</label>
            <Dropdown
              id="icon"
              v-model="menuForm.icon"
              :options="availableIcons"
              optionLabel="name"
              optionValue="class"
              placeholder="Select an icon"
              :class="{ 'p-invalid': submitted && !menuForm.icon }"
            >
              <template #value="slotProps">
                <div v-if="slotProps.value" class="icon-option">
                  <i :class="slotProps.value" class="mr-2"></i>
                  <span>{{ getIconName(slotProps.value) }}</span>
                </div>
                <span v-else>Select an icon</span>
              </template>
              <template #option="slotProps">
                <div class="icon-option">
                  <i :class="slotProps.option.class" class="mr-2"></i>
                  <span>{{ slotProps.option.name }}</span>
                </div>
              </template>
            </Dropdown>
            <small v-if="submitted && !menuForm.icon" class="p-error">Icon is required.</small>
          </div>

          <div class="form-field">
            <label for="parent">Parent Menu</label>
            <Dropdown
              id="parent"
              v-model="menuForm.parentId"
              :options="parentMenuOptions"
              optionLabel="label"
              optionValue="id"
              placeholder="Select a parent menu (optional)"
            >
            </Dropdown>
          </div>

          <div class="form-field">
            <label for="roles">Roles</label>
            <MultiSelect
              id="roles"
              v-model="menuForm.roles"
              :options="availableRoles"
              optionLabel="name"
              optionValue="value"
              placeholder="Select roles (optional)"
              display="chip"
            />
            <small class="helper-text">Leave empty to make visible to all roles</small>
          </div>

          <div class="form-field">
            <label for="order">Order</label>
            <InputNumber 
              id="order" 
              v-model="menuForm.order" 
              :min="1" 
              :max="100"
            />
          </div>

          <div class="form-field">
            <label for="visible" class="checkbox-label">Visibility</label>
            <div class="visibility-toggle">
              <InputSwitch v-model="menuForm.visible" />
              <span>{{ menuForm.visible ? 'Visible' : 'Hidden' }}</span>
            </div>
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
            @click="saveMenu" 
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
import { useUserStore } from '../stores/user'
import AppLayout from '../components/layout/AppLayout.vue'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import InputSwitch from 'primevue/inputswitch'
import Dropdown from 'primevue/dropdown'
import MultiSelect from 'primevue/multiselect'
import Tree from 'primevue/tree'
import Tag from 'primevue/tag'
import ConfirmDialog from 'primevue/confirmdialog'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'

const userStore = useUserStore()
const confirm = useConfirm()
const toast = useToast()

const menus = ref([])
const menuTree = ref([])
const selectedMenuKey = ref(null)
const selectedMenu = ref(null)
const loading = ref(true)
const saving = ref(false)
const showAddDialog = ref(false)
const submitted = ref(false)
const editingMenu = ref(null)

const menuForm = reactive({
  id: null,
  label: '',
  path: '',
  icon: '',
  parentId: null,
  roles: [],
  order: 1,
  visible: true
})

const availableRoles = [
  { name: 'Admin', value: 'admin' },
  { name: 'Lead', value: 'lead' },
  { name: 'User', value: 'user' }
]

const availableIcons = [
  { name: 'Home', class: 'pi pi-home' },
  { name: 'Users', class: 'pi pi-users' },
  { name: 'Tasks', class: 'pi pi-tasks' },
  { name: 'Shield', class: 'pi pi-shield' },
  { name: 'Cog', class: 'pi pi-cog' },
  { name: 'Bars', class: 'pi pi-bars' },
  { name: 'Chart', class: 'pi pi-chart-bar' },
  { name: 'Calendar', class: 'pi pi-calendar' },
  { name: 'Envelope', class: 'pi pi-envelope' },
  { name: 'Bell', class: 'pi pi-bell' }
]

const parentMenuOptions = computed(() => {
  const options = [{ id: null, label: 'None (Top Level)' }]
  // Only top-level menus can be parents
  const topLevelMenus = menus.value.filter(menu => !menu.parentId)
  topLevelMenus.forEach(menu => {
    // Don't include the current menu as a parent option when editing
    if (!editingMenu.value || menu.id !== editingMenu.value.id) {
      options.push({ id: menu.id, label: menu.label })
    }
  })
  return options
})

const getIconName = (iconClass) => {
  const icon = availableIcons.find(i => i.class === iconClass)
  return icon ? icon.name : iconClass
}

const getParentName = (menu) => {
  if (!menu.parentId) return 'None (Top Level)'
  const parent = menus.value.find(m => m.id === menu.parentId)
  return parent ? parent.label : 'Unknown'
}

const onMenuSelect = (node) => {
  selectedMenu.value = node
}

const resetForm = () => {
  menuForm.id = null
  menuForm.label = ''
  menuForm.path = ''
  menuForm.icon = ''
  menuForm.parentId = null
  menuForm.roles = []
  menuForm.order = 1
  menuForm.visible = true
  submitted.value = false
  editingMenu.value = null
}

const editMenu = (menu) => {
  editingMenu.value = menu
  menuForm.id = menu.id
  menuForm.label = menu.label
  menuForm.path = menu.path
  menuForm.icon = menu.icon
  menuForm.parentId = menu.parentId
  menuForm.roles = [...(menu.roles || [])]
  menuForm.order = menu.order || 1
  menuForm.visible = menu.visible !== false // Default to true if not specified
  showAddDialog.value = true
}

const saveMenu = async () => {
  submitted.value = true

  // Validate required fields
  if (!menuForm.label || !menuForm.path || !menuForm.icon) {
    return
  }

  saving.value = true

  try {
    const menuData = {
      id: menuForm.id || Date.now(),
      label: menuForm.label,
      path: menuForm.path,
      icon: menuForm.icon,
      parentId: menuForm.parentId,
      roles: [...menuForm.roles],
      order: menuForm.order,
      visible: menuForm.visible
    }

    if (editingMenu.value) {
      // Update existing menu
      const index = menus.value.findIndex(m => m.id === menuForm.id)
      if (index !== -1) {
        menus.value[index] = menuData
      }
      toast.add({ severity: 'success', summary: 'Success', detail: 'Menu updated successfully', life: 3000 })
    } else {
      // Add new menu
      menus.value.push(menuData)
      toast.add({ severity: 'success', summary: 'Success', detail: 'Menu created successfully', life: 3000 })
    }
    
    // Rebuild the menu tree
    buildMenuTree()
    showAddDialog.value = false
    resetForm()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.message, life: 3000 })
  } finally {
    saving.value = false
  }
}

const confirmDeleteMenu = (menu) => {
  // Check if menu has children
  const hasChildren = menus.value.some(m => m.parentId === menu.id)
  
  if (hasChildren) {
    toast.add({ 
      severity: 'error', 
      summary: 'Error', 
      detail: 'Cannot delete a menu with child items. Please delete child items first.', 
      life: 3000 
    })
    return
  }

  confirm.require({
    message: `Are you sure you want to delete the menu "${menu.label}"?`,
    header: 'Delete Confirmation',
    icon: 'pi pi-exclamation-triangle',
    acceptClass: 'p-button-danger',
    accept: () => deleteMenu(menu),
    reject: () => {}
  })
}

const deleteMenu = (menu) => {
  menus.value = menus.value.filter(m => m.id !== menu.id)
  
  // Clear selection if the deleted menu was selected
  if (selectedMenu.value && selectedMenu.value.id === menu.id) {
    selectedMenu.value = null
    selectedMenuKey.value = null
  }
  
  // Rebuild the menu tree
  buildMenuTree()
  toast.add({ severity: 'success', summary: 'Success', detail: 'Menu deleted successfully', life: 3000 })
}

const buildMenuTree = () => {
  // Sort menus by order
  const sortedMenus = [...menus.value].sort((a, b) => (a.order || 0) - (b.order || 0))
  
  // Get top-level menus
  const topLevelMenus = sortedMenus.filter(menu => !menu.parentId)
  
  // Build tree nodes
  menuTree.value = topLevelMenus.map(menu => {
    return createTreeNode(menu, sortedMenus)
  })
}

const createTreeNode = (menu, allMenus) => {
  const children = allMenus
    .filter(m => m.parentId === menu.id)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map(child => createTreeNode(child, allMenus))
  
  return {
    key: menu.id.toString(),
    label: menu.label,
    data: menu,
    icon: menu.icon,
    children: children.length ? children : undefined
  }
}

const loadMenus = async () => {
  loading.value = true
  try {
    // In a real app, this would call an API to get menus
    // For demo purposes, we'll use mock data
    setTimeout(() => {
      menus.value = [
        {
          id: 1,
          label: 'Dashboard',
          path: '/',
          icon: 'pi pi-home',
          parentId: null,
          roles: [],
          order: 1,
          visible: true
        },
        {
          id: 2,
          label: 'User Management',
          path: '/users',
          icon: 'pi pi-users',
          parentId: null,
          roles: ['admin', 'lead'],
          order: 2,
          visible: true
        },
        {
          id: 3,
          label: 'Task Management',
          path: '/tasks',
          icon: 'pi pi-tasks',
          parentId: null,
          roles: ['admin', 'lead'],
          order: 3,
          visible: true
        },
        {
          id: 4,
          label: 'Administration',
          path: '/admin',
          icon: 'pi pi-cog',
          parentId: null,
          roles: ['admin'],
          order: 4,
          visible: true
        },
        {
          id: 5,
          label: 'Role Management',
          path: '/roles',
          icon: 'pi pi-shield',
          parentId: 4,
          roles: ['admin'],
          order: 1,
          visible: true
        },
        {
          id: 6,
          label: 'Menu Management',
          path: '/menus',
          icon: 'pi pi-bars',
          parentId: 4,
          roles: ['admin'],
          order: 2,
          visible: true
        }
      ]
      
      buildMenuTree()
      loading.value = false
    }, 500)
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load menus', life: 3000 })
    loading.value = false
  }
}

onMounted(() => {
  loadMenus()
})
</script>

<style scoped>
.menu-management {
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

.menu-content {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 1.5rem;
}

.menu-tree-panel, .menu-details-panel {
  display: flex;
  flex-direction: column;
}

.menu-tree {
  height: 100%;
  min-height: 400px;
}

.menu-tree-node {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.menu-icon {
  font-size: 1rem;
}

.menu-roles-tag {
  margin-left: auto;
  font-size: 0.7rem;
  background-color: var(--secondary-color);
}

.menu-details-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.menu-details-header h3 {
  margin: 0;
}

.menu-actions {
  display: flex;
  gap: 0.5rem;
}

.menu-details {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.detail-item {
  display: flex;
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 0.5rem;
}

.detail-label {
  font-weight: 500;
  width: 100px;
  color: var(--text-primary);
}

.detail-value {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.role-tag {
  font-size: 0.8rem;
}

.no-roles {
  font-style: italic;
  color: var(--text-secondary);
}

.empty-details {
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.empty-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  color: var(--text-secondary);
  padding: 2rem;
}

.empty-message i {
  font-size: 3rem;
  opacity: 0.5;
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

.checkbox-label {
  margin-bottom: 0;
}

.visibility-toggle {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.helper-text {
  color: var(--text-secondary);
  font-size: 0.8rem;
  font-style: italic;
}

.icon-option {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.mr-2 {
  margin-right: 0.5rem;
}

@media (max-width: 768px) {
  .menu-content {
    grid-template-columns: 1fr;
  }
}
</style> 
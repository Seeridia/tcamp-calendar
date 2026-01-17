<template>
  <div>
    <h2 class="text-4xl mb-4 text-gray-800 dark:text-gray-100">日历账号管理</h2>

    <!-- Calendar List -->
    <div class="space-y-3">
      <div
        v-for="cal in accountStore.calendars"
        :key="cal.id"
        class="flex items-center justify-between p-4 bg-gray-50 dark:bg-neutral-900 rounded-xl"
      >
        <div class="flex items-center gap-3 flex-1 min-w-0">
          <!-- Color Dot -->
          <div
            class="w-4 h-4 rounded-full flex-shrink-0"
            :style="{ backgroundColor: cal.color }"
          ></div>

          <div class="flex flex-col min-w-0">
            <span class="font-medium truncate">{{ cal.name }}</span>
            <span class="text-xs text-gray-500 truncate">
              {{ cal.type === 'subscription' ? '订阅日历' : '本地日历' }}
              <span v-if="cal.type === 'subscription' && cal.url"> · {{ cal.url }}</span>
            </span>
            <span
              v-if="cal.type === 'subscription' && cal.lastSyncAt"
              class="text-xs text-gray-400"
            >
              上次同步：{{ formatSyncTime(cal.lastSyncAt) }}
            </span>
            <span
              v-if="cal.type === 'subscription' && cal.status === 'error'"
              class="text-xs text-red-500"
            >
              同步失败：{{ cal.error || '未知错误' }}
            </span>
          </div>
        </div>

        <div class="flex items-center gap-3 ml-4">
          <button
            v-if="cal.type === 'subscription'"
            class="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-neutral-800 transition-colors"
            :disabled="cal.status === 'syncing'"
            :title="cal.status === 'syncing' ? '同步中...' : '手动同步'"
            @click.stop="handleRefresh(cal.id)"
          >
            <RefreshCw
              class="w-5 h-5 text-gray-500"
              :class="{ 'animate-spin': cal.status === 'syncing' }"
            />
          </button>
          <!-- Visibility Toggle -->
          <button
            class="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-neutral-800 transition-colors"
            @click.stop="toggleVisibility(cal.id)"
          >
            <Eye
              class="w-5 h-5 text-gray-500"
              :class="{ 'opacity-100': cal.isVisible, 'opacity-40': !cal.isVisible }"
            />
          </button>

          <!-- Menu / Edit -->
          <button
            class="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-neutral-800 transition-colors"
            @click.stop="openEditModal(cal)"
          >
            <MoreVertical class="w-5 h-5 text-gray-500" />
          </button>
        </div>
      </div>
    </div>

    <!-- Add Button -->
    <PrimaryButton class="mt-6" @click="openAddModal">
      <Plus class="w-5 h-5" />
      添加日历
    </PrimaryButton>

    <!-- Edit/Add Modal -->
    <Teleport to="body">
      <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <!-- Backdrop -->
        <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" @click="closeModal"></div>

        <!-- Content -->
        <div
          class="relative bg-white dark:bg-neutral-900 w-full max-w-sm rounded-2xl p-6 shadow-xl space-y-4"
        >
          <h2 class="text-lg font-bold">{{ isEditing ? '编辑日历' : '添加日历' }}</h2>

          <div class="space-y-1">
            <label class="text-sm text-gray-500">名称</label>
            <FormInput v-model="nameInput" placeholder="例如：工作" />
          </div>

          <div class="space-y-1">
            <label class="text-sm text-gray-500">类型</label>
            <div class="flex gap-3">
              <button
                class="flex-1 py-2 rounded-xl border text-sm"
                :class="form.type === 'local' ? 'border-blue-500 text-blue-600' : 'border-gray-200'"
                @click="form.type = 'local'"
              >
                本地日历
              </button>
              <button
                class="flex-1 py-2 rounded-xl border text-sm"
                :class="
                  form.type === 'subscription' ? 'border-blue-500 text-blue-600' : 'border-gray-200'
                "
                @click="form.type = 'subscription'"
              >
                订阅日历
              </button>
            </div>
          </div>

          <div v-if="form.type === 'subscription'" class="space-y-1">
            <label class="text-sm text-gray-500">订阅 URL</label>
            <FormInput v-model="urlInput" placeholder="https://example.com/calendar.ics" />
          </div>

          <div class="space-y-1">
            <label class="text-sm text-gray-500">颜色</label>
            <div class="flex gap-3 flex-wrap">
              <button
                v-for="color in presetColors"
                :key="color"
                class="w-8 h-8 rounded-full border-2 transition-all"
                :class="
                  form.color === color
                    ? 'border-gray-900 dark:border-white scale-110'
                    : 'border-transparent'
                "
                :style="{ backgroundColor: color }"
                @click="form.color = color"
              ></button>
            </div>
          </div>

          <div class="flex gap-3 pt-4">
            <button
              v-if="isEditing"
              class="flex-1 py-2.5 rounded-xl bg-red-50 text-red-500 font-medium"
              @click="handleDelete"
            >
              删除
            </button>
            <button
              class="flex-1 py-2.5 rounded-xl bg-gray-100 dark:bg-neutral-800 font-medium"
              @click="closeModal"
            >
              取消
            </button>
            <button
              class="flex-1 py-2.5 rounded-xl bg-blue-500 text-white font-medium disabled:opacity-50"
              :disabled="!form.name || (form.type === 'subscription' && !form.url)"
              @click="handleSave"
            >
              保存
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useAccountStore } from '@/stores/useAccountStore'
import { useEventStore } from '@/stores/useEventStore'
import type { CalendarAccount } from '@/models'
import { Plus, MoreVertical, Eye, RefreshCw } from 'lucide-vue-next'
import PrimaryButton from '@/components/ui/PrimaryButton.vue'
import FormInput from '@/components/form/FormInput.vue'

const accountStore = useAccountStore()
const eventStore = useEventStore()

const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref<string | null>(null)

const form = reactive({
  name: '',
  color: '#3b82f6',
  type: 'local' as CalendarAccount['type'],
  url: '',
})

const nameInput = computed({
  get: () => (typeof form.name === 'string' ? form.name : ''),
  set: (value: string | number) => {
    form.name = String(value)
  },
})

const urlInput = computed({
  get: () => (typeof form.url === 'string' ? form.url : ''),
  set: (value: string | number) => {
    form.url = String(value)
  },
})

const presetColors = [
  '#3b82f6', // 蓝色
  '#ef4444', // 红色
  '#22c55e', // 绿色
  '#eab308', // 黄色
  '#a855f7', // 紫色
  '#ec4899', // 粉色
  '#f97316', // 橙色
  '#6b7280', // 灰色
]

/** 切换日历显示状态 */
function toggleVisibility(id: string) {
  accountStore.toggleCalendarVisibility(id)
}

/** 打开添加日历弹窗 */
function openAddModal() {
  isEditing.value = false
  editingId.value = null
  form.name = ''
  form.color = presetColors[0] || '#3b82f6'
  form.type = 'local'
  form.url = ''
  showModal.value = true
}

/** 打开编辑日历弹窗 */
function openEditModal(cal: CalendarAccount) {
  isEditing.value = true
  editingId.value = cal.id
  form.name = cal.name
  form.color = cal.color
  form.type = cal.type || 'local'
  form.url = cal.url || ''
  if (typeof form.name !== 'string') {
    form.name = ''
  }
  showModal.value = true
}

function closeModal() {
  showModal.value = false
}

/** 保存日历设置 */
function handleSave() {
  if (!form.name) return
  if (form.type === 'subscription' && !form.url) return

  if (isEditing.value && editingId.value) {
    accountStore.updateCalendar(editingId.value, {
      name: form.name,
      color: form.color,
      type: form.type,
      url: form.type === 'subscription' ? form.url : undefined,
    })
  } else {
    accountStore.addCalendar({
      name: form.name,
      color: form.color,
      type: form.type,
      url: form.type === 'subscription' ? form.url : undefined,
    })
  }
  closeModal()
}

/** 删除日历 */
function handleDelete() {
  if (editingId.value) {
    accountStore.deleteCalendar(editingId.value)
    closeModal()
  }
}

async function handleRefresh(id: string) {
  const count = await eventStore.syncSubscription(id)
  if (count > 0) {
    alert(`成功同步 ${count} 个事件`)
  }
}

function formatSyncTime(value: string) {
  try {
    return new Date(value).toLocaleString()
  } catch {
    return value
  }
}
</script>

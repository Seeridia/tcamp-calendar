<template>
  <div class="h-full flex flex-col bg-white dark:bg-black text-gray-900 dark:text-gray-100">
    <!-- Header -->
    <div class="flex items-center gap-3 px-4 py-3 border-b border-gray-100 dark:border-neutral-800">
      <button
        class="w-8 h-8 flex items-center justify-center -ml-2 rounded-full active:bg-gray-100 dark:active:bg-neutral-800"
        @click="router.back()"
      >
        <ArrowLeft class="w-5 h-5" />
      </button>
      <h1 class="text-lg font-medium">日历账号管理</h1>
    </div>

    <!-- Calendar List -->
    <div class="flex-1 overflow-y-auto p-4 space-y-3">
      <div
        v-for="cal in store.calendars"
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
          </div>
        </div>

        <div class="flex items-center gap-3 ml-4">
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

    <!-- FAB Add Button -->
    <PrimaryButton @click="openAddModal">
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
            <input
              v-model="form.name"
              type="text"
              class="w-full px-4 py-2 bg-gray-100 dark:bg-neutral-800 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="例如：工作"
            />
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
              :disabled="!form.name"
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
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useCalendarEventsStore } from '@/stores/useCalendarStore'
import type { CalendarAccount } from '@/models'
import { ArrowLeft, Plus, MoreVertical, Eye } from 'lucide-vue-next'
import PrimaryButton from '@/components/PrimaryButton.vue'

const router = useRouter()
const store = useCalendarEventsStore()

const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref<string | null>(null)

const form = reactive({
  name: '',
  color: '#3b82f6',
})

const presetColors = [
  '#3b82f6', // Blue
  '#ef4444', // Red
  '#22c55e', // Green
  '#eab308', // Yellow
  '#a855f7', // Purple
  '#ec4899', // Pink
  '#f97316', // Orange
  '#6b7280', // Gray
]

function toggleVisibility(id: string) {
  store.toggleCalendarVisibility(id)
}

function openAddModal() {
  isEditing.value = false
  editingId.value = null
  form.name = ''
  form.color = presetColors[0]
  showModal.value = true
}

function openEditModal(cal: CalendarAccount) {
  isEditing.value = true
  editingId.value = cal.id
  form.name = cal.name
  form.color = cal.color
  showModal.value = true
}

function closeModal() {
  showModal.value = false
}

function handleSave() {
  if (!form.name) return

  if (isEditing.value && editingId.value) {
    store.updateCalendar(editingId.value, {
      name: form.name,
      color: form.color,
    })
  } else {
    store.addCalendar(form.name, form.color)
  }
  closeModal()
}

function handleDelete() {
  if (editingId.value) {
    // Confirm?
    // For now direct delete
    store.deleteCalendar(editingId.value)
    closeModal()
  }
}
</script>

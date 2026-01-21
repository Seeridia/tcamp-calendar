<template>
  <Teleport to="body">
    <div v-if="visible" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <!-- 背景遮罩（Backdrop） -->
      <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" @click="handleClose"></div>

      <!-- 弹窗内容（Content） -->
      <div
        class="relative bg-white dark:bg-neutral-900 w-full max-w-lg rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col"
      >
        <!-- 头部（Header） -->
        <div
          class="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-neutral-800"
        >
          <h2 class="text-xl font-bold">{{ isEditing ? '编辑日程' : '添加日程' }}</h2>
          <button
            class="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors"
            @click="handleClose"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- 表单（Form） -->
        <div class="flex-1 overflow-y-auto p-6 space-y-4">
          <!-- 标题 -->
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700 dark:text-gray-300">标题</label>
            <input
              v-model="form.title"
              type="text"
              class="w-full px-4 py-2 bg-gray-50 dark:bg-neutral-800 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="添加标题"
            />
          </div>

          <!-- 日期时间 -->
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700 dark:text-gray-300">开始</label>
              <input
                v-model="form.startDate"
                type="date"
                class="w-full px-4 py-2 bg-gray-50 dark:bg-neutral-800 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                v-if="!form.allDay"
                v-model="form.startTime"
                type="time"
                class="w-full px-4 py-2 bg-gray-50 dark:bg-neutral-800 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700 dark:text-gray-300">结束</label>
              <input
                v-model="form.endDate"
                type="date"
                class="w-full px-4 py-2 bg-gray-50 dark:bg-neutral-800 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                v-if="!form.allDay"
                v-model="form.endTime"
                type="time"
                class="w-full px-4 py-2 bg-gray-50 dark:bg-neutral-800 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <!-- 全天事件 -->
          <div class="flex items-center justify-between py-2">
            <label class="text-sm font-medium text-gray-700 dark:text-gray-300">全天</label>
            <input
              v-model="form.allDay"
              type="checkbox"
              class="w-5 h-5 rounded border-gray-300 text-blue-500 focus:ring-blue-500"
            />
          </div>

          <!-- 所属日历 -->
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700 dark:text-gray-300">日历</label>
            <select
              v-model="form.calendarId"
              class="w-full px-4 py-2 bg-gray-50 dark:bg-neutral-800 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option v-for="cal in availableCalendars" :key="cal.id" :value="cal.id">
                {{ cal.name }}
              </option>
            </select>
          </div>

          <!-- 地点 -->
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700 dark:text-gray-300">地点</label>
            <input
              v-model="form.location"
              type="text"
              class="w-full px-4 py-2 bg-gray-50 dark:bg-neutral-800 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="添加地点"
            />
          </div>

          <!-- 描述 -->
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700 dark:text-gray-300">描述</label>
            <textarea
              v-model="form.description"
              rows="3"
              class="w-full px-4 py-2 bg-gray-50 dark:bg-neutral-800 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="添加描述"
            ></textarea>
          </div>

          <!-- 颜色选择 -->
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700 dark:text-gray-300">颜色</label>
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
        </div>

        <!-- 底部（Footer） -->
        <div
          class="flex gap-3 px-6 py-4 border-t border-gray-100 dark:border-neutral-800 bg-gray-50 dark:bg-neutral-800/50"
        >
          <button
            v-if="isEditing"
            class="flex-1 py-2.5 rounded-xl bg-red-50 text-red-500 font-medium hover:bg-red-100 transition-colors"
            @click="handleDelete"
          >
            删除
          </button>
          <button
            class="flex-1 py-2.5 rounded-xl bg-gray-100 dark:bg-neutral-800 font-medium hover:bg-gray-200 dark:hover:bg-neutral-700 transition-colors"
            @click="handleClose"
          >
            取消
          </button>
          <button
            class="flex-1 py-2.5 rounded-xl bg-blue-500 text-white font-medium hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            :disabled="!canSave"
            @click="handleSave"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { reactive, computed, watch } from 'vue'
import { X } from 'lucide-vue-next'
import { useEventStore } from '@/stores/useEventStore'
import { useAccountStore } from '@/stores/useAccountStore'
import type { CalendarEvent } from '@/models'
import dayjs from 'dayjs'

const props = defineProps<{
  visible: boolean
  event?: CalendarEvent
}>()

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'saved'): void
}>()

const eventStore = useEventStore()
const accountStore = useAccountStore()

const isEditing = computed(() => !!props.event)

const form = reactive({
  title: '',
  startDate: '',
  startTime: '',
  endDate: '',
  endTime: '',
  allDay: false,
  calendarId: '',
  location: '',
  description: '',
  color: '#3b82f6',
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

const availableCalendars = computed(() => accountStore.calendars)

const canSave = computed(() => {
  return form.title.trim() && form.startDate && form.endDate && form.calendarId
})

// 当编辑事件时，填充表单
watch(
  () => props.event,
  (event) => {
    if (event) {
      form.title = event.title
      form.startDate = dayjs(event.start).format('YYYY-MM-DD')
      form.startTime = dayjs(event.start).format('HH:mm')
      form.endDate = dayjs(event.end).format('YYYY-MM-DD')
      form.endTime = dayjs(event.end).format('HH:mm')
      form.allDay = event.allDay || false
      form.calendarId = event.calendarId
      form.location = event.location || ''
      form.description = event.description || ''
      form.color = event.color || '#3b82f6'
    } else {
      // 新建事件时的默认值
      resetForm()
    }
  },
  { immediate: true },
)

// 当打开弹窗时，设置默认值
watch(
  () => props.visible,
  (visible) => {
    if (visible && !props.event) {
      resetForm()
    }
  },
)

/** 重置表单 */
function resetForm() {
  const now = dayjs()
  form.title = ''
  form.startDate = now.format('YYYY-MM-DD')
  form.startTime = now.format('HH:mm')
  form.endDate = now.add(1, 'hour').format('YYYY-MM-DD')
  form.endTime = now.add(1, 'hour').format('HH:mm')
  form.allDay = false
  form.calendarId = accountStore.calendars[0]?.id || ''
  form.location = ''
  form.description = ''
  form.color = '#3b82f6'
}

function handleClose() {
  emit('update:visible', false)
}

/** 保存日程 */
function handleSave() {
  if (!canSave.value) return

  // 构建开始和结束时间
  const start = form.allDay
    ? dayjs(form.startDate).startOf('day').toDate()
    : dayjs(`${form.startDate} ${form.startTime}`).toDate()

  const end = form.allDay
    ? dayjs(form.endDate).endOf('day').toDate()
    : dayjs(`${form.endDate} ${form.endTime}`).toDate()

  const eventData: Partial<CalendarEvent> = {
    title: form.title,
    start,
    end,
    allDay: form.allDay,
    calendarId: form.calendarId,
    location: form.location || undefined,
    description: form.description || undefined,
    color: form.color,
  }

  if (isEditing.value && props.event) {
    // 更新现有事件
    eventStore.updateEvent(props.event.id, eventData)
  } else {
    // 创建新事件
    eventStore.addEvent(eventData as CalendarEvent)
  }

  emit('saved')
  handleClose()
}

/** 删除日程 */
function handleDelete() {
  if (props.event) {
    eventStore.deleteEvent(props.event.id)
    emit('saved')
    handleClose()
  }
}
</script>

<template>
  <div>
    <h2 class="text-4xl mb-4 text-gray-800 dark:text-gray-100">
      {{ isEditing ? '编辑日程' : '添加日程' }}
    </h2>

    <!-- 表单（Form） -->
    <div class="space-y-6">
      <!-- 标题 -->
      <div class="space-y-2">
        <label class="text-sm font-medium text-gray-700 dark:text-gray-300">标题</label>
        <FormInput v-model="form.title" placeholder="添加标题" autofocus />
      </div>

      <!-- 日期时间 -->
      <div class="grid grid-cols-2 gap-4">
        <div class="space-y-2">
          <label class="text-sm font-medium text-gray-700 dark:text-gray-300">开始</label>
          <FormInput v-model="form.startDate" type="date" />
          <FormInput v-if="!form.allDay" v-model="form.startTime" type="time" />
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium text-gray-700 dark:text-gray-300">结束</label>
          <FormInput v-model="form.endDate" type="date" />
          <FormInput v-if="!form.allDay" v-model="form.endTime" type="time" />
          <p v-if="timeRangeError" class="text-xs text-red-500">{{ timeRangeError }}</p>
        </div>
      </div>

      <!-- 全天事件 -->
      <div class="flex items-center justify-between p-4 bg-gray-50 dark:bg-neutral-900 rounded-xl">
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
        <FormSelect v-model="form.calendarId">
          <option v-for="cal in availableCalendars" :key="cal.id" :value="cal.id">
            {{ cal.name }}
          </option>
        </FormSelect>
      </div>

      <!-- 地点 -->
      <div class="space-y-2">
        <label class="text-sm font-medium text-gray-700 dark:text-gray-300">地点</label>
        <FormInput v-model="form.location" placeholder="添加地点" />
      </div>

      <!-- 描述 -->
      <div class="space-y-2">
        <label class="text-sm font-medium text-gray-700 dark:text-gray-300">描述</label>
        <FormTextarea v-model="form.description" placeholder="添加描述" />
      </div>

      <!-- 颜色选择 -->
      <div class="space-y-2">
        <label class="text-sm font-medium text-gray-700 dark:text-gray-300">颜色</label>
        <div class="flex gap-3 flex-wrap">
          <button
            v-for="color in presetColors"
            :key="color"
            class="w-10 h-10 rounded-full border-2 transition-all"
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

    <!-- 底部操作（Footer Actions） -->
    <div class="space-y-3 mt-6">
      <button
        v-if="isEditing"
        class="w-full py-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-500 font-medium hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
        @click="handleDelete"
      >
        删除日程
      </button>
      <div class="flex gap-3">
        <button
          class="flex-1 py-3 rounded-xl bg-gray-100 dark:bg-neutral-800 font-medium hover:bg-gray-200 dark:hover:bg-neutral-700 transition-colors"
          @click="handleCancel"
        >
          取消
        </button>
        <button
          class="flex-1 py-3 rounded-xl bg-blue-500 text-white font-medium hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          :disabled="!canSave"
          @click="handleSave"
        >
          保存
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, onMounted } from 'vue'
import { useEventStore } from '@/stores/useEventStore'
import { useAccountStore } from '@/stores/useAccountStore'
import { useRouter, useRoute } from 'vue-router'
import type { CalendarEvent } from '@/models'
import dayjs from 'dayjs'
import FormInput from '@/components/form/FormInput.vue'
import FormTextarea from '@/components/form/FormTextarea.vue'
import FormSelect from '@/components/form/FormSelect.vue'

const router = useRouter()
const route = useRoute()
const eventStore = useEventStore()
const accountStore = useAccountStore()

const eventId = route.params.id as string | undefined
const isEditing = computed(() => !!eventId)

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

const availableCalendars = computed(() => accountStore.calendars.filter((c) => c.type === 'local'))

const startDateTime = computed(() => {
  if (!form.startDate) return null
  return form.allDay
    ? dayjs(form.startDate).startOf('day')
    : dayjs(`${form.startDate} ${form.startTime || '00:00'}`)
})

const endDateTime = computed(() => {
  if (!form.endDate) return null
  return form.allDay
    ? dayjs(form.endDate).endOf('day')
    : dayjs(`${form.endDate} ${form.endTime || '00:00'}`)
})

const timeRangeError = computed(() => {
  if (!startDateTime.value || !endDateTime.value) return ''
  if (endDateTime.value.isBefore(startDateTime.value)) {
    return '结束时间不能早于开始时间'
  }
  return ''
})

const canSave = computed(() => {
  return (
    form.title.trim() && form.startDate && form.endDate && form.calendarId && !timeRangeError.value
  )
})

/** 重置表单 */
function resetForm() {
  const now = dayjs()
  form.title = ''
  form.startDate = now.format('YYYY-MM-DD')
  form.startTime = now.format('HH:mm')
  form.endDate = now.add(1, 'hour').format('YYYY-MM-DD')
  form.endTime = now.add(1, 'hour').format('HH:mm')
  form.allDay = false
  form.calendarId = accountStore.getDefaultLocalCalendarId()
  form.location = ''
  form.description = ''
  form.color = '#3b82f6'
}

/** 加载事件数据 */
function loadEvent() {
  if (eventId) {
    const event = eventStore.events.find((e) => e.id === eventId)
    if (event) {
      const calendar = accountStore.getCalendarById(event.calendarId)
      if (calendar?.type === 'subscription') {
        alert('订阅日历事件不允许编辑')
        router.back()
        return
      }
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
    }
  } else {
    resetForm()
  }
}

function handleCancel() {
  router.back()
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

  if (isEditing.value && eventId) {
    // 更新现有事件
    eventStore.updateEvent(eventId, eventData)
  } else {
    // 创建新事件
    eventStore.addEvent(eventData as CalendarEvent)
  }

  router.back()
}

/** 删除日程 */
function handleDelete() {
  if (eventId) {
    eventStore.deleteEvent(eventId)
    router.back()
  }
}

onMounted(() => {
  loadEvent()
})
</script>

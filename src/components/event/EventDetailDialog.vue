<template>
  <Transition name="modal">
    <div v-if="modelValue" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <!-- 背景遮罩（Backdrop） -->
      <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" @click="close"></div>

      <!-- 对话内容（Dialog Content） -->
      <div
        class="relative w-full max-w-sm bg-white dark:bg-neutral-800 rounded-3xl shadow-2xl overflow-hidden transform transition-all"
      >
        <div class="p-6">
          <div class="flex justify-between items-start mb-4">
            <div
              class="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400"
            >
              <Calendar :size="24" />
            </div>
            <button
              class="p-2 hover:bg-gray-100 dark:hover:bg-neutral-700 rounded-full transition-colors"
              @click="close"
            >
              <X :size="20" class="text-gray-400" />
            </button>
          </div>

          <h3 class="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            {{ event?.title }}
          </h3>

          <div class="space-y-4">
            <div class="flex items-center gap-3 text-gray-600 dark:text-gray-400">
              <Clock :size="18" />
              <span class="text-sm"
                >{{ formatTime(event?.start) }} - {{ formatTime(event?.end) }}</span
              >
            </div>

            <div
              v-if="event?.description"
              class="text-sm text-gray-500 dark:text-gray-500 leading-relaxed"
            >
              {{ event.description }}
            </div>
          </div>

          <div class="mt-8 flex gap-3">
            <button
              v-if="canEdit"
              class="flex-1 py-3 px-4 bg-gray-100 dark:bg-neutral-700 text-gray-700 dark:text-gray-200 font-medium rounded-xl hover:bg-gray-200 dark:hover:bg-neutral-600 transition-colors"
              @click="onEdit"
            >
              编辑
            </button>
            <button
              class="flex-1 py-3 px-4 bg-blue-500 text-white font-medium rounded-xl hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/20"
              @click="close"
            >
              确定
            </button>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { Calendar, Clock, X } from 'lucide-vue-next'
import type { CalendarEvent } from '@/models'
import { useAccountStore } from '@/stores/useAccountStore'
import dayjs from 'dayjs'
import { computed } from 'vue'

const props = defineProps<{
  modelValue: boolean
  event: CalendarEvent | null
}>()

const emit = defineEmits(['update:modelValue', 'edit'])

function close() {
  emit('update:modelValue', false)
}

function onEdit() {
  emit('edit')
  close()
}

const accountStore = useAccountStore()
const canEdit = computed(() => {
  if (!props.event) return false
  const calendar = accountStore.getCalendarById(props.event.calendarId)
  return calendar?.type !== 'subscription'
})

function formatTime(date: Date | undefined) {
  if (!date) return ''
  return dayjs(date).format('MM月DD日 HH:mm')
}
</script>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
  transform: scale(0.9) translateY(20px);
}

.modal-enter-to,
.modal-leave-from {
  opacity: 1;
  transform: scale(1) translateY(0);
}
</style>

<template>
  <div class="px-6 py-4 min-h-screen">
    <h2 class="text-3xl font-bold mb-6 text-gray-900 dark:text-gray-100">搜索日程</h2>

    <div class="relative mb-8">
      <div class="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-400">
        <Search :size="20" />
      </div>
      <input
        v-model="searchQuery"
        type="text"
        placeholder="搜索日程标题或描述..."
        class="w-full pl-12 pr-4 py-3.5 rounded-2xl border-none bg-gray-100 dark:bg-neutral-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-blue-500/50 transition-all outline-none"
      />
    </div>

    <div v-if="filteredEvents.length > 0" class="space-y-3">
      <EventCard
        v-for="event in filteredEvents"
        :key="event.id"
        :item="event"
        class="cursor-pointer active:scale-[0.98] transition-transform"
        @click="handleEventClick(event)"
      />
    </div>

    <div
      v-else-if="searchQuery"
      class="flex flex-col items-center justify-center py-20 text-gray-400"
    >
      <div
        class="w-16 h-16 mb-4 rounded-full bg-gray-50 dark:bg-neutral-800/50 flex items-center justify-center"
      >
        <SearchX :size="32" />
      </div>
      <p>未找到匹配的日程</p>
    </div>

    <div v-else class="flex flex-col items-center justify-center py-20 text-gray-400">
      <p>输入关键词搜索日程</p>
    </div>

    <EventDetailDialog v-model="showDetail" :event="selectedEvent" @edit="handleEditEvent" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useEventStore } from '@/stores/useEventStore'
import { Search, SearchX } from 'lucide-vue-next'
import EventCard from '@/components/event/EventCard.vue'
import EventDetailDialog from '@/components/event/EventDetailDialog.vue'
import type { CalendarEvent } from '@/models'
import { useRouter } from 'vue-router'

const eventStore = useEventStore()
const searchQuery = ref('')
const showDetail = ref(false)
const selectedEvent = ref<CalendarEvent | null>(null)
const router = useRouter()

const filteredEvents = computed(() => {
  if (!searchQuery.value.trim()) return []

  const query = searchQuery.value.toLowerCase()
  return eventStore.events.filter(
    (event) =>
      event.title.toLowerCase().includes(query) || event.description?.toLowerCase().includes(query),
  )
})

function handleEventClick(event: CalendarEvent) {
  selectedEvent.value = event
  showDetail.value = true
}

function handleEditEvent() {
  if (selectedEvent.value) {
    router.push(`/event/${selectedEvent.value.id}/edit`)
  }
}
</script>

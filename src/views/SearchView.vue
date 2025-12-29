<template>
  <div>
    <h2 class="text-4xl mb-4 text-gray-800 dark:text-gray-100">搜索日程</h2>
    <div class="mb-4">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="搜索日程标题、描述..."
        class="w-full px-4 py-2 rounded-4xl border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-800 dark:text-gray-100 focus:inline-none"
      />
    </div>
    <div v-if="filteredEvents.length > 0" class="space-y-2">
      <EventCard v-for="event in filteredEvents" :key="event.id" :item="event" />
    </div>
    <div v-else-if="searchQuery" class="text-center text-gray-500 dark:text-gray-400 mt-8">
      未找到匹配的日程
    </div>
    <div v-else class="text-center text-gray-500 dark:text-gray-400 mt-8">输入关键词搜索日程</div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useEventStore } from '@/stores/useEventStore'
import EventCard from '@/components/event/EventCard.vue'

const eventStore = useEventStore()
const searchQuery = ref('')

const filteredEvents = computed(() => {
  if (!searchQuery.value.trim()) return []

  const query = searchQuery.value.toLowerCase()
  return eventStore.events.filter(
    (event) =>
      event.title.toLowerCase().includes(query) || event.description?.toLowerCase().includes(query),
  )
})
</script>

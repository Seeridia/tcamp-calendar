<template>
  <div class="w-full min-h-screen flex flex-col items-center p-4">
    <!-- 封面图片 -->
    <div class="w-full max-w-4xl mb-4">
      <img
        v-if="imageUrl"
        class="w-full max-h-[60vh] rounded-xl object-cover"
        :src="imageUrl"
      />

      <div v-else class="w-full h-48 flex items-center justify-center rounded-xl bg-gray-50">
        <p class="text-gray-500">加载中...</p>
      </div>
    </div>

    <!-- 当天的日程列表 -->
    <div class="w-full max-w-4xl space-y-4 overflow-auto">
      <EventCard
        v-for="event in eventTodayList"
        :key="event.id"
        :item="event"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { useCalendarEventsStore } from '@/stores/calendarStore';
import EventCard from '@/components/EventCard.vue';

const BING_IMAGE_FETCH_URL = 'https://api.xygeng.cn/bing'
const imageUrl = ref<string>('')

const eventStore = useCalendarEventsStore();
const eventTodayList = eventStore.eventsForToday;

async function fetchImageUrl() {
  try {
    const response = await axios.get(BING_IMAGE_FETCH_URL)
    imageUrl.value = response.data.data.urls[0]
  } catch (error) {
    console.error('Error fetching image URL:', error)
  }
}

onMounted(() => {
  fetchImageUrl();
  eventStore.setViewState('day');
})
</script>

<template>
  <div class="w-full h-screen flex flex-col relative overflow-hidden">
    <!-- 背景图片容器 -->
    <div class="relative h-[70vh] flex flex-col">
      <!-- 封面图片 -->
      <div class="absolute inset-0">
        <img
          v-if="imageInfo.url"
          class="w-full h-full object-cover rounded-2xl"
          :src="imageInfo.url"
          :alt="imageInfo.title"
        />
        <!-- 图片加载中 -->
        <div v-else class="w-full flex items-center justify-center bg-gradient-to-br">
          <p>加载中...</p>
        </div>
      </div>

      <div class="absolute inset-0 flex flex-col justify-between">
        <!-- 日期信息叠加层 -->
        <div class="flex justify-between items-end z-10 p-6 text-white">
          <div class="flex flex-col items-center">
            <!-- 年月 -->
            <div class="text-2xl font-light mb-2">{{ currentYear }} / {{ currentMonth }}</div>

            <!-- 日期 -->
            <div class="text-8xl font-bold">
              {{ currentDay }}
            </div>
          </div>

          <!-- 星期和农历 -->
          <div class="text-right text-lg space-y-1">
            <div>{{ weekDay }}</div>
            <div class="text-base opacity-90">{{ lunarMonth }}{{ lunarDay }}</div>
            <div class="text-sm opacity-80">{{ lunarYear }}</div>
          </div>
        </div>

        <!-- 图片版权信息 -->
        <div class="relative z-10 px-6 pb-4 text-white text-sm font-serif">
          <p class="opacity-80">{{ imageInfo.title }}</p>
        </div>
      </div>
    </div>

    <!-- 底部日程列表 -->
    <div
      class="relative z-20 bg-white dark:bg-black mt-4 rounded-2xl max-h-[40vh] overflow-hidden flex flex-col"
    >
      <!-- 日程列表 -->
      <div class="flex-1 overflow-y-auto px-4 py-2">
        <div v-if="eventTodayList.length > 0" class="space-y-2">
          <EventCard v-for="event in eventTodayList" :key="event.id" :item="event" />
        </div>
        <div v-else class="py-8 text-center text-gray-400">
          <p>今天没有日程安排</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import { useCalendarEventsStore } from '@/stores/useCalendarStore'
import EventCard from '@/components/ui/EventCard.vue'
import { Lunar } from 'lunar-javascript'

dayjs.locale('zh-cn')

const BING_IMAGE_FETCH_URL = 'https://api.xygeng.cn/bing'

type ImageInfoType = {
  url: string
  title: string
  copyright: string
}

const imageInfo = ref<ImageInfoType>({
  url: '',
  title: '',
  copyright: '',
})

const eventStore = useCalendarEventsStore()
const eventTodayList = eventStore.eventsForToday

// 当前日期信息
const now = dayjs()
const currentYear = computed(() => now.format('YYYY'))
const currentMonth = computed(() => now.format('MM'))
const currentDay = computed(() => now.format('DD'))
const weekDay = computed(() => {
  const days = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  return days[now.day()]
})

// 农历信息（使用lunar-javascript库）
const lunar = computed(() => Lunar.fromDate(now.toDate()))
const lunarYear = computed(
  () => lunar.value.getMonthInGanZhi() + '月 ' + lunar.value.getDayInGanZhi() + '日',
)
const lunarMonth = computed(() => lunar.value.getMonthInChinese() + lunar.value.getDayInChinese())
const lunarDay = computed(() => '')

async function fetchImageUrl() {
  try {
    const cachedData = localStorage.getItem('bingImageCache')
    const cacheTime = localStorage.getItem('bingImageCacheTime')
    const now = Date.now()

    if (cachedData && cacheTime && now - parseInt(cacheTime) < 24 * 60 * 60 * 1000) {
      const cached = JSON.parse(cachedData)
      imageInfo.value = cached
      return
    }
    const response = await axios.get(BING_IMAGE_FETCH_URL)
    const newImageInfo = {
      url: response.data.data.urls[0],
      title: response.data.data.title,
      copyright: response.data.data.copyright,
    }
    imageInfo.value = newImageInfo
    localStorage.setItem('bingImageCache', JSON.stringify(newImageInfo))
    localStorage.setItem('bingImageCacheTime', now.toString())
  } catch (error) {
    console.error('Error fetching image URL:', error)
  }
}

onMounted(() => {
  fetchImageUrl()
  eventStore.setViewState('day')
})
</script>

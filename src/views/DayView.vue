<template>
  <div class="w-full h-screen flex flex-col relative overflow-hidden bg-gray-50">
    <!-- 背景图片容器 -->
    <div class="relative flex-1 flex flex-col">
      <!-- 封面图片 -->
      <div class="absolute inset-0">
        <img
          v-if="imageInfo.url"
          class="w-full h-full object-cover rounded-2xl"
          :src="imageInfo.url"
          :alt="imageInfo.title"
        />
        <!-- 图片加载中 -->
        <div v-else class="w-full h-full flex items-center justify-center bg-gradient-to-br">
          <p>加载中...</p>
        </div>
      </div>

      <div class="absolute inset-0 rounded-2xl flex flex-col justify-between">
        <!-- 日期信息叠加层 -->
        <div class="flex justify-between items-end z-10 p-6 text-white">
          <div>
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
        <div class="relative z-10 px-6 pb-4 text-white text-sm">
          <p class="opacity-80">{{ imageInfo.title }}</p>
        </div>
      </div>
    </div>

    <!-- 底部日程列表 -->
    <div
      class="relative z-20 bg-white rounded-t-3xl shadow-2xl max-h-[40vh] overflow-hidden flex flex-col"
    >
      <!-- 日程列表 -->
      <div class="flex-1 overflow-y-auto px-4 py-2">
        <div v-if="eventTodayList.length > 0" class="space-y-2 pb-20">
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
import { useCalendarEventsStore } from '@/stores/calendarStore'
import EventCard from '@/components/EventCard.vue'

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

// 农历信息（简化版，实际应该使用农历库）
const lunarYear = computed(() => '丙戌月 庚申日') // 示例数据
const lunarMonth = computed(() => '八月廿七') // 示例数据
const lunarDay = computed(() => '') // 已包含在 lunarMonth 中

async function fetchImageUrl() {
  try {
    const response = await axios.get(BING_IMAGE_FETCH_URL)
    imageInfo.value.url = response.data.data.urls[0]
    imageInfo.value.title = response.data.data.title
    imageInfo.value.copyright = response.data.data.copyright
  } catch (error) {
    console.error('Error fetching image URL:', error)
  }
}

onMounted(() => {
  fetchImageUrl()
  eventStore.setViewState('day')
})
</script>

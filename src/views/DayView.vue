<template>
  <div class="w-full min-h-screen flex flex-col relative">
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
          <div class="text-right space-y-1">
            <div>{{ weekDay }}</div>
            <div>{{ lunarMonth }}{{ lunarDay }}</div>
            <div>{{ lunarYear }}</div>
          </div>
        </div>

        <!-- 图片版权信息 -->
        <div class="relative z-10 px-6 pb-4 text-white text-sm font-serif">
          <p class="opacity-80">{{ imageInfo.title }}</p>
        </div>
      </div>
    </div>

    <!-- 底部日程列表 -->
    <div class="relative z-20 bg-white dark:bg-neutral-800 mt-4 rounded-2xl flex flex-col">
      <!-- 日程列表 -->
      <div class="p-4">
        <div v-if="eventTodayList.length > 0">
          <EventCard
            v-for="event in eventTodayList"
            :key="event.id"
            :item="event"
            class="cursor-pointer active:scale-[0.98] transition-transform"
            @click="handleEventClick(event)"
          />
        </div>
        <div v-else class="py-8 text-center text-gray-400">
          <p>今天没有日程安排</p>
        </div>
      </div>
    </div>

    <!-- 详情对话框 -->
    <EventDetailDialog v-model="showDetail" :event="selectedEvent" @edit="handleEditEvent" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import dayjs from 'dayjs'
import { useEventStore } from '@/stores/useEventStore'
import { useViewStateStore } from '@/stores/useViewStateStore'
import { useUserSettingsStore } from '@/stores/userSettingsStore'
import EventCard from '@/components/event/EventCard.vue'
import EventDetailDialog from '@/components/event/EventDetailDialog.vue'
import type { CalendarEvent } from '@/models'
import { getLunarInfo } from '@/utils/date'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

import { useBingImage } from '@/composables/useBingImage'

const { imageInfo, fetchImageUrl } = useBingImage()
const eventStore = useEventStore()
const viewStateStore = useViewStateStore()
const settingsStore = useUserSettingsStore()
const router = useRouter()

const showDetail = ref(false)
const selectedEvent = ref<CalendarEvent | null>(null)

// 获取今天的事件列表
const eventTodayList = computed(() => eventStore.eventsForToday)

function handleEventClick(event: CalendarEvent) {
  selectedEvent.value = event
  showDetail.value = true
}

function handleEditEvent() {
  if (selectedEvent.value) {
    router.push(`/event/${selectedEvent.value.id}/edit`)
  }
}

const displayDate = computed(() => viewStateStore.view.currentDate ?? new Date())

// 当前日期信息
const currentYear = computed(() => {
  const lang = settingsStore.settingConfig?.interface?.language
  return dayjs(displayDate.value)
    .locale(lang === 'en' ? 'en' : 'zh-cn')
    .format('YYYY')
})
const currentMonth = computed(() => {
  const lang = settingsStore.settingConfig?.interface?.language
  return dayjs(displayDate.value)
    .locale(lang === 'en' ? 'en' : 'zh-cn')
    .format('MM')
})
const currentDay = computed(() => {
  const lang = settingsStore.settingConfig?.interface?.language
  return dayjs(displayDate.value)
    .locale(lang === 'en' ? 'en' : 'zh-cn')
    .format('DD')
})
const weekDay = computed(() => {
  const lang = settingsStore.settingConfig?.interface?.language
  return dayjs(displayDate.value)
    .locale(lang === 'en' ? 'en' : 'zh-cn')
    .format('dddd')
})

// 农历信息
const lunar = computed(() => getLunarInfo(displayDate.value))
const lunarYear = computed(() => `${lunar.value.monthInGanZhi}月 ${lunar.value.dayInGanZhi}日`)
const lunarMonth = computed(() => lunar.value.monthInChinese + '月')
const lunarDay = computed(() => lunar.value.dayInChinese)

onMounted(() => {
  fetchImageUrl()
  viewStateStore.setViewState('day')
})
</script>

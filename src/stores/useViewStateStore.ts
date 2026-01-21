import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { CalendarViewState } from '@/models'

/** 视图状态 Store */
export const useViewStateStore = defineStore(
  'viewState',
  () => {
    /** 当前视图状态 */
    const view = ref<CalendarViewState>({
      currentDate: new Date(),
      viewMode: 'week',
    })

    /** 设置视图模式 */
    function setViewState(mode: CalendarViewState['viewMode']) {
      view.value.viewMode = mode
    }

    /** 设置当前日期 */
    function setCurrentDate(date: Date) {
      view.value.currentDate = date
    }

    /** 获取显示的日期文本 */
    function setShowDate(date: Date, mode: CalendarViewState['viewMode']): string {
      view.value.viewMode = mode

      if (mode === 'month') {
        return `${date.getFullYear()}`
      } else if (mode === 'week') {
        return `${date.getFullYear()} / ${date.getMonth() + 1}`
      } else {
        return '今日'
      }
    }

    return {
      view,
      setViewState,
      setCurrentDate,
      setShowDate,
    }
  },
  {
    persist: {
      serializer: {
        serialize: JSON.stringify,
        deserialize: (str: string) => {
          const data = JSON.parse(str)
          if (data.view && data.view.currentDate) {
            data.view.currentDate = new Date(data.view.currentDate)
          }
          return data
        },
      },
    },
  },
)

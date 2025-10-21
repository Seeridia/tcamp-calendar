import type { SettingConfig } from '@/models/settingConfig'
import configMerge from '@/utils/configMerge'
import { defineStore } from 'pinia'
import { ref } from 'vue'

const DEFAULT_CONFIG: SettingConfig = {
  interface: {
    theme: 'system',
    language: 'zh-CN',
  },
  display: {
    startDayOfWeek: '1',
    timeFormatHour: '24',
    extendedMonthView: false,
  },
  reminder: {
    enabled: true,
    minutesBefore: '15 分钟前',
    allDayEventReminderTime: '09:00',
  },
}

export const useUserSettingsStore = defineStore(
  'settings',
  () => {
    const settingConfig = ref<SettingConfig>({ ...DEFAULT_CONFIG })

    /**
     * 设置配置项，合并新的配置到现有配置中。
     * @param newConfig - 要更新的配置项，支持部分更新嵌套属性。
     */
    function setSettingConfig(newConfig: Partial<SettingConfig>): void {
      settingConfig.value = configMerge(settingConfig.value, newConfig) as SettingConfig
    }

    return {
      settingConfig,
      setSettingConfig,
    }
  },
  {
    persist: {
      key: 'settingsStore',
      pick: ['settingConfig'],
    },
  },
)

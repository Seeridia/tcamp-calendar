import { watch } from 'vue'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import 'dayjs/locale/en'
import { useUserSettingsStore } from '@/stores/userSettingsStore'

type SupportedLanguage = 'zh-CN' | 'en'

function normalizeLanguage(lang?: string): SupportedLanguage {
  return lang === 'en' ? 'en' : 'zh-CN'
}

export function useLanguage() {
  const settingsStore = useUserSettingsStore()

  const initLanguage = () => {
    watch(
      () => settingsStore.settingConfig?.interface?.language,
      (newLang) => {
        const lang = normalizeLanguage(newLang)
        document.documentElement.lang = lang
        dayjs.locale(lang === 'en' ? 'en' : 'zh-cn')
      },
      { immediate: true },
    )
  }

  return {
    initLanguage,
  }
}

import { watch } from 'vue'
import { useUserSettingsStore } from '@/stores/userSettingsStore'
import { useColorMode } from '@vueuse/core'

/**
 * 主题切换逻辑 Composable
 * 基于 VueUse 的 useColorMode 实现，支持 'light' | 'dark' | 'auto'
 */
export function useTheme() {
  const settingsStore = useUserSettingsStore()

  // 使用 VueUse 的颜色模式管理
  const mode = useColorMode({
    attribute: 'class',
    emitAuto: true,
  })

  /**
   * 初始化主题并与设置存储同步
   */
  const initTheme = () => {
    // 将设置中的主题同步到 useColorMode
    watch(
      () => settingsStore.settingConfig?.interface?.theme,
      (newTheme) => {
        if (newTheme === 'system') {
          mode.value = 'auto'
        } else if (newTheme === 'dark' || newTheme === 'light') {
          mode.value = newTheme
        }
      },
      { immediate: true },
    )
  }

  return {
    initTheme,
    mode,
  }
}

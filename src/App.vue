<script setup lang="ts">
import '@/assets/style/index.css'
import { RouterView } from 'vue-router'
import { useUserSettingsStore } from '@/stores/userSettingsStore'
import { watchEffect } from 'vue'

const settingsStore = useUserSettingsStore()

watchEffect(() => {
  const theme = settingsStore.settingConfig?.interface?.theme
  const root = document.documentElement

  if (theme === 'dark') {
    root.classList.add('dark')
  } else if (theme === 'light') {
    root.classList.remove('dark')
  } else {
    // System
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }
})
</script>

<template>
  <RouterView />
</template>

<script setup lang="ts">
import { useUserSettingsStore } from '@/stores/userSettingsStore'
import type { SettingConfig } from '@/models/settingConfig'
import { computed } from 'vue'

const props = defineProps<{
  settingItemKey: string
  groupId: string
}>()

const settingsStore = useUserSettingsStore()

const checked = computed({
  get() {
    const group = settingsStore.settingConfig[props.groupId as keyof SettingConfig]
    if (group) {
      return group[props.settingItemKey as keyof typeof group] as boolean
    }
    return false
  },
  set(value: boolean) {
    settingsStore.setSettingConfig({
      [props.groupId]: {
        [props.settingItemKey]: value,
      },
    })
  },
})
</script>

<template>
  <label class="inline-flex relative items-center cursor-pointer">
    <input v-model="checked" type="checkbox" class="sr-only peer" />
    <div
      class="w-11 h-6 bg-gray-200 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"
    ></div>
  </label>
</template>

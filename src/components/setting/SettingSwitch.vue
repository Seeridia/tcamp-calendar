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
  <label class="relative cursor-pointer">
    <input v-model="checked" type="checkbox" class="sr-only peer" />
    <div
      class="w-11 h-6 bg-gray-200 rounded-full peer dark:bg-neutral-600 peer-checked:bg-blue-600 peer-checked:after:translate-x-5 after:content-[''] after:absolute after:translate-y-1 after:left-[4px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all"
    ></div>
  </label>
</template>

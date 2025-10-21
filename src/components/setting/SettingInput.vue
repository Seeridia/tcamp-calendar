<script setup lang="ts">
import { useUserSettingsStore } from '@/stores/userSettingsStore'
import type { SettingConfig } from '@/models/settingConfig'
import { computed } from 'vue'

type SettingInputOption = {
  placeholder?: string
}

const props = defineProps<{
  settingItemKey: string
  settingOption?: SettingInputOption
  groupId: string
}>()

const settingsStore = useUserSettingsStore()

const inputed = computed({
  get() {
    const group = settingsStore.settingConfig[props.groupId as keyof SettingConfig]
    if (group) {
      return group[props.settingItemKey as keyof typeof group] as string
    }
    return ''
  },
  set(value: string) {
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
    <input
      v-model="inputed"
      type="text"
      :placeholder="settingOption?.placeholder || ''"
      class="border-none rounded-lg bg-gray-100 dark:bg-neutral-600 text-gray-900 dark:text-gray-100 focus:ring-0 focus:outline-none px-3 py-2 w-32"
    />
  </label>
</template>

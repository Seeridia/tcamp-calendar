<script setup lang="ts">
import { useUserSettingsStore } from '@/stores/userSettingsStore'
import type { SettingConfig } from '@/models/settingConfig'
import { computed } from 'vue'

const props = defineProps<{
  settingItemKey: string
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
  <label class="inline-flex relative items-center cursor-pointer">
    <input
      v-model="inputed"
      type="text"
      placeholder=""
      class="border border-gray-300 rounded-md p-2"
    />
  </label>
</template>

<template>
  <div>
    <div
      ref="menuButton"
      class="border-none rounded-lg bg-gray-100 dark:bg-neutral-600 text-gray-900 dark:text-gray-100 focus:ring-0 focus:outline-none px-3 py-2 w-32 cursor-pointer"
      @click="showModal = true"
    >
      {{ selected || '请选择' }}
    </div>
    <SelectionMenu
      v-model:visible="showModal"
      :option-list="optionList"
      :menu-style="menuPosition"
      @selected="handleSelect"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import SelectionMenu from '../SelectionMenu.vue'
import { useUserSettingsStore } from '@/stores/userSettingsStore'
import type { SettingConfig } from '@/models/settingConfig'

const settingsStore = useUserSettingsStore()

const props = defineProps<{
  settingItemKey: string
  settingOption: SettingSelectionOption
  groupId: string
}>()

const selected = computed({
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

type SettingSelectionOption = {
  optionList: { id: string; title: string }[]
}

const optionList = props.settingOption.optionList

const menuButton = ref<HTMLElement>()

const menuPosition = computed(() => {
  if (!menuButton.value) return {}
  const rect = menuButton.value.getBoundingClientRect()
  return {
    top: `${rect.bottom + 8}px`,
    right: '20px',
  }
})

const showModal = ref(false)

function handleSelect(selectedId: string) {
  selected.value = selectedId
  showModal.value = false
}
</script>

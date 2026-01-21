<template>
  <div>
    <div
      ref="menuButton"
      class="border-none rounded-lg bg-gray-100 dark:bg-neutral-600 text-gray-900 dark:text-gray-100 focus:ring-0 focus:outline-none px-3 py-2 w-32 cursor-pointer"
      @click="showModal = true"
    >
      {{ selectedLabel || '请选择' }}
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
import SelectionMenu from '@/components/ui/SelectionMenu.vue'
import { useUserSettingsStore } from '@/stores/userSettingsStore'
import type { SettingConfig } from '@/models/settingConfig'

const settingsStore = useUserSettingsStore()

type SettingValue = string | number | boolean

const props = defineProps<{
  settingItemKey: string
  settingOption: SettingSelectionOption
  groupId: string
}>()

const currentValue = computed({
  get() {
    const group = settingsStore.settingConfig[props.groupId as keyof SettingConfig]
    if (group) {
      return group[props.settingItemKey as keyof typeof group] as SettingValue | undefined
    }
    return undefined
  },
  set(value: SettingValue) {
    settingsStore.setSettingConfig({
      [props.groupId]: {
        [props.settingItemKey]: value,
      },
    })
  },
})

type SettingSelectionItem = { label: string; value: SettingValue }

type SettingSelectionOption = {
  items: SettingSelectionItem[]
}

const selectedLabel = computed(() => {
  const val = currentValue.value
  if (val === undefined) return ''
  const found = props.settingOption.items.find((item) => item.value === val)
  return found ? found.label : String(val)
})

const optionList = computed(() => {
  return props.settingOption.items.map((item) => ({
    id: String(item.value), // SelectionMenu 需要字符串 ID（SelectionMenu expects string ID）
    title: item.label,
  }))
})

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
  // SelectionMenu 会发出字符串 ID，需要找到原始值（SelectionMenu emits string ID）
  // 注意：假设值转换为字符串后是唯一的（Note: values stringify uniquely）
  const originalItem = props.settingOption.items.find((item) => String(item.value) === selectedId)
  if (originalItem) {
    currentValue.value = originalItem.value
  }
  showModal.value = false
}
</script>

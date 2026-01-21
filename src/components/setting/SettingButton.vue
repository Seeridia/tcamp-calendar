<script setup lang="ts">
const props = defineProps<{
  settingItemKey?: string
  settingOption?: {
    label?: string
    action?: string
  }
  label?: string // 回退字段（供手动使用，Fallback for manual usage）
}>()

const emit = defineEmits<{
  (e: 'click', action?: string): void
}>()

function handleClick() {
  emit('click', props.settingOption?.action)
}
</script>

<template>
  <div class="flex items-center">
    <button
      class="border-none rounded-lg bg-gray-100 dark:bg-neutral-600 text-gray-900 dark:text-gray-100 focus:ring-0 focus:outline-none px-3 py-2 cursor-pointer"
      @click="handleClick"
    >
      {{ label || settingOption?.label || 'Action' }}
    </button>
  </div>
</template>

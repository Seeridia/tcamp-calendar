<script setup lang="ts">
const props = defineProps<{
  settingItemKey: string
  settingOption?: {
    label?: string
    action?: string // e.g., 'export', 'import'
  }
}>()

const emit = defineEmits<{
  (e: 'click', action?: string): void
}>()

function handleClick() {
  emit('click', props.settingOption?.action)
}
</script>

<template>
  <button
    class="bg-blue-600 hover:bg-blue-700 text-white font-medium py-1 px-4 rounded-lg transition-colors text-sm"
    @click="handleClick"
  >
    {{ settingOption?.label || 'Action' }}
  </button>
</template>

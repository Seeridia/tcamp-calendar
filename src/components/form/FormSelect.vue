<script setup lang="ts">
defineProps<{
  modelValue: string | number
  disabled?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number): void
}>()
</script>

<template>
  <select
    :value="modelValue"
    :disabled="disabled"
    class="w-full px-4 py-3 bg-gray-50 dark:bg-neutral-800 border-2 border-transparent rounded-xl outline-none focus:border-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
  >
    <slot />
  </select>
</template>

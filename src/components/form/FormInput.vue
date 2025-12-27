<script setup lang="ts">
defineProps<{
  modelValue: string | number
  type?: 'text' | 'date' | 'time' | 'email' | 'tel'
  placeholder?: string
  disabled?: boolean
  autofocus?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number): void
}>()
</script>

<template>
  <input
    :type="type || 'text'"
    :value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :autofocus="autofocus"
    class="w-full px-4 py-3 bg-gray-50 dark:bg-neutral-800 border-2 border-transparent rounded-xl outline-none focus:border-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
  />
</template>

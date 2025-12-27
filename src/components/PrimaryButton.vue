<script setup lang="ts">
defineProps<{
  disabled?: boolean
}>()

const emit = defineEmits<{
  (e: 'click'): void
}>()
</script>

<template>
  <button
    :disabled="disabled"
    class="w-full flex items-center justify-center gap-2 bg-blue-500 text-white rounded-xl py-3 font-medium active:scale-[0.98] transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
    @click="emit('click')"
  >
    <slot />
  </button>
</template>

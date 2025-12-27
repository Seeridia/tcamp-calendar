<script setup lang="ts">
import { ChevronRight } from 'lucide-vue-next'
import { RouterLink } from 'vue-router'

defineProps<{
  settingItemKey?: string
  settingOption: {
    to: string
    label?: string
    icon?: string
  }
}>()
</script>

<template>
  <RouterLink
    :to="settingOption.to"
    class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
  >
    <ChevronRight class="w-5 h-5" />
  </RouterLink>
</template>

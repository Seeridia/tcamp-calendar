<script setup lang="ts">
import '@/assets/style/index.css'
import { RouterView, useRoute } from 'vue-router'
import { ref, watch } from 'vue'
import { useTheme } from '@/composables/useTheme'
import { useLanguage } from '@/composables/useLanguage'

const { initTheme } = useTheme()
initTheme()
const { initLanguage } = useLanguage()
initLanguage()

const route = useRoute()
const transitionName = ref('fade')
let lastPosition = window.history.state?.position ?? 0

watch(
  () => route.fullPath,
  () => {
    const position = window.history.state?.position ?? 0
    if (position === lastPosition) {
      transitionName.value = 'fade'
    } else {
      transitionName.value = position < lastPosition ? 'slide-right' : 'slide-left'
    }
    lastPosition = position
  },
)
</script>

<template>
  <RouterView v-slot="{ Component }">
    <Transition :name="transitionName" mode="out-in">
      <component :is="Component" />
    </Transition>
  </RouterView>
</template>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-left-enter-active,
.slide-left-leave-active,
.slide-right-enter-active,
.slide-right-leave-active {
  transition:
    transform 0.2s ease,
    opacity 0.2s ease;
}

.slide-left-enter-from {
  transform: translateX(12px);
  opacity: 0;
}

.slide-left-leave-to {
  transform: translateX(-12px);
  opacity: 0;
}

.slide-right-enter-from {
  transform: translateX(-12px);
  opacity: 0;
}

.slide-right-leave-to {
  transform: translateX(12px);
  opacity: 0;
}
</style>

<template>
  <div class="flex flex-col h-screen bg-gray-100 dark:bg-black transition-colors">
    <!-- 顶部导航栏 -->
    <TopOption />

    <!-- 主体内容 -->
    <main
      :class="['flex-1 min-h-0 p-4 mx-2', isWeekView ? 'overflow-hidden' : 'overflow-y-auto']"
      style="
        padding-top: calc(var(--topbar-height, 3.5rem) + var(--safe-top));
        padding-bottom: var(--safe-bottom);
        padding-left: var(--safe-left);
        padding-right: var(--safe-right);
      "
    >
      <RouterView class="h-full" />
    </main>

    <!-- 底部导航栏 -->
    <NavBar />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import NavBar from '@/components/layout/NavBar.vue'
import TopOption from '@/components/layout/TopOption.vue'

const route = useRoute()
const isWeekView = computed(() => route.path.startsWith('/week'))
</script>

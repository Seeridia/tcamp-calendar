<template>
  <div class="flex flex-col min-h-screen bg-gray-100 dark:bg-black transition-colors">
    <!-- 顶部导航栏 -->
    <TopOption />

    <!-- 主体内容 -->
    <main
      class="flex-1 overflow-y-auto m-4 mt-2"
      style="
        padding-bottom: var(--safe-bottom);
        padding-left: var(--safe-left);
        padding-right: var(--safe-right);
      "
    >
      <RouterView />
    </main>

    <!-- 底部导航栏 -->
    <NavBar />
  </div>
</template>

<script setup lang="ts">
import NavBar from '@/components/layout/NavBar.vue'
import TopOption from '@/components/layout/TopOption.vue'
</script>

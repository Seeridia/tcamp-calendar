<template>
  <div class="flex flex-col min-h-screen bg-gray-100 dark:bg-neutral-900 transition-colors">
    <!-- 返回按钮 -->
    <div class="p-4 flex items-center h-16 mb-2">
      <button
        class="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
        @click="$router.back()"
      >
        <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M15 19l-7-7 7-7"
          />
        </svg>
      </button>
    </div>

    <!-- 主体内容 -->
    <main class="flex-1 overflow-y-auto ml-4 mr-4">
      <RouterView />
    </main>
  </div>
</template>

<script setup lang="ts">
// 简单布局，不包含顶部和底部导航栏
</script>

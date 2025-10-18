<template>
  <header
    class="flex items-center justify-between px-5 py-2 dark:border-neutral-800 bg-gray-100/50 dark:bg-neutral-900/80 backdrop-blur-md sticky top-0 z-50"
  >
    <!-- 当前视图日期 -->
    <h1 class="text-lg font-medium text-gray-800 dark:text-gray-100 select-none">
      {{ currentTitle }}
    </h1>
    <div>
      <!-- 汉堡菜单 -->
      <button
        @click="toggleMenu"
        class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-800 transition"
      >
        <Menu :size="20" />
      </button>

      <!-- 添加按钮 -->
      <button
        @click="openAddModal"
        class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-800 transition"
      >
        <Plus :size="20" />
      </button>
    </div>

    <!-- 抽屉菜单 -->
    <Transition name="fade">
      <div
        v-if="menuVisible"
        class="fixed inset-0 bg-black/40 flex justify-end z-40"
        @click.self="menuVisible = false"
      >
        <div
          class="w-64 h-full bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md border-l border-gray-200 dark:border-neutral-800 p-4"
        >
          <h2 class="text-base font-semibold mb-4">菜单</h2>
          <nav class="flex flex-col gap-3">
            <RouterLink to="/search" class="hover:text-blue-500">🔍 搜索日程</RouterLink>
            <RouterLink to="/settings" class="hover:text-blue-500">⚙️ 设置</RouterLink>
          </nav>
        </div>
      </div>
    </Transition>
  </header>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useCalendarEventsStore } from '@/stores/calendarStore'
import { Menu, Plus } from 'lucide-vue-next'

const store = useCalendarEventsStore()
const menuVisible = ref(false)

const toggleMenu = () => (menuVisible.value = !menuVisible.value)
const openAddModal = () => {
  // 可触发添加日程弹窗（可用 emit 或 store 状态控制）
  console.log('打开添加日程窗口')
}

const currentTitle = computed(() => store.setShowDate(new Date(), store.view.viewMode))
</script>

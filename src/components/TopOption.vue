<template>
  <header
    class="flex items-center justify-between px-5 py-2 dark:border-neutral-800 bg-gray-100/50 dark:bg-neutral-900/80 backdrop-blur-md sticky top-0 z-50"
  >
    <!-- 当前视图日期 -->
    <h1 class="text-lg font-medium text-gray-800 dark:text-gray-100 select-none">
      {{ currentTitle }}
    </h1>
    <div>
      <!-- 添加按钮 -->
      <button
        class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-800 transition"
        @click="openAddModal"
      >
        <Plus :size="20" />
      </button>

      <!-- 汉堡菜单 -->
      <button
        class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-800 transition"
        @click="toggleMenu"
      >
        <Menu :size="20" />
      </button>
    </div>

    <!-- 菜单弹窗 -->
    <Transition name="slide">
      <div
        v-if="menuVisible"
        class="absolute top-14 right-5 bg-white dark:bg-neutral-800 rounded-xl shadow-lg border border-gray-200 dark:border-neutral-700 overflow-hidden min-w-[160px]"
      >
        <button
          class="w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-neutral-700 transition flex items-center gap-2 text-gray-800 dark:text-gray-100"
          @click="goToSearch"
        >
          <span>搜索日程</span>
        </button>
        <button
          class="w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-neutral-700 transition flex items-center gap-2 text-gray-800 dark:text-gray-100"
          @click="goToSettings"
        >
          <span>设置</span>
        </button>
      </div>
    </Transition>
  </header>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCalendarEventsStore } from '@/stores/calendarStore'
import { Menu, Plus } from 'lucide-vue-next'

const store = useCalendarEventsStore()
const router = useRouter()
const menuVisible = ref(false)

const toggleMenu = () => (menuVisible.value = !menuVisible.value)
const openAddModal = () => {
  // 可触发添加日程弹窗（可用 emit 或 store 状态控制）
  console.log('打开添加日程窗口')
}

const goToSearch = () => {
  menuVisible.value = false
  router.push('/search')
}

const goToSettings = () => {
  menuVisible.value = false
  router.push('/settings')
}

const currentTitle = computed(() => store.setShowDate(new Date(), store.view.viewMode))
</script>

<style scoped>
.slide-enter-active,
.slide-leave-active {
  transition: all 0.2s ease;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>

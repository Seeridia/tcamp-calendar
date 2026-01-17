<template>
  <header
    class="flex items-center justify-between px-5 py-2 bg-gray-100/50 dark:bg-black/80 backdrop-blur-md sticky top-0 z-50"
    style="
      padding-top: calc(0.5rem + var(--safe-top));
      padding-left: calc(1.25rem + var(--safe-left));
      padding-right: calc(1.25rem + var(--safe-right));
    "
  >
    <!-- 当前视图日期 -->
    <h1 class="text-lg font-medium text-gray-800 dark:text-gray-100 select-none">
      {{ currentTitle }}
    </h1>
    <div class="text-lg font-medium text-gray-800 dark:text-gray-100 select-none">
      <!-- 回到今天 -->
      <button
        v-if="showTodayButton"
        class="px-2 py-1 text-sm rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100 dark:border-neutral-700 dark:text-gray-100 dark:hover:bg-neutral-800 transition mr-1"
        @click="backToToday"
      >
        今日
      </button>

      <!-- 添加按钮 -->
      <button
        class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-800 transition"
        @click="openAddModal"
      >
        <Plus :size="20" />
      </button>

      <!-- 汉堡菜单 -->
      <button
        ref="menuButton"
        class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-800 transition"
        @click="toggleMenu"
      >
        <Menu :size="20" />
      </button>

      <!-- 菜单弹窗 -->
      <TopOptionMenu
        v-if="menuVisible"
        :style="menuPosition"
        :menu-list="menuList"
        @close="menuVisible = false"
      />
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useViewStateStore } from '@/stores/useViewStateStore'
import { Menu, Plus } from 'lucide-vue-next'
import router from '@/router'
import { useRoute } from 'vue-router'
import type { MenuItem } from '@/models/menuItem'
import TopOptionMenu from './TopOptionMenu.vue'

const viewStateStore = useViewStateStore()
const route = useRoute()
const menuVisible = ref(false)
const menuButton = ref<HTMLElement>()

// 根据当前路由动态生成菜单列表
const menuList = computed<MenuItem[]>(() => {
  const baseMenu: MenuItem[] = [
    {
      id: 1,
      title: '搜索日程',
      routeFunc: () => {
        router.push('/search')
      },
    },
    {
      id: 2,
      title: '设置',
      routeFunc: () => {
        router.push('/settings')
      },
    },
  ]

  // 如果当前在 /day 页面，添加“分享”选项
  if (route.path === '/day') {
    baseMenu.splice(1, 0, {
      id: 3,
      title: '分享',
      routeFunc: () => {
        console.log('分享当前日程')
      },
    })
  }

  return baseMenu
})

const toggleMenu = () => (menuVisible.value = !menuVisible.value)
const openAddModal = () => {
  router.push('/event/new')
}

const currentTitle = computed(() =>
  viewStateStore.setShowDate(viewStateStore.view.currentDate, viewStateStore.view.viewMode),
)

const showTodayButton = computed(() => {
  return viewStateStore.view.viewMode === 'week' || viewStateStore.view.viewMode === 'month'
})

function backToToday() {
  viewStateStore.setCurrentDate(new Date())
}

// 计算菜单弹窗的位置
const menuPosition = computed(() => {
  if (!menuButton.value) return {}
  const rect = menuButton.value.getBoundingClientRect()
  return {
    top: `${rect.bottom + 8}px`,
    right: '20px',
  }
})
</script>

<style scoped></style>

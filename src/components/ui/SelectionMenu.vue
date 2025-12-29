<template>
  <!-- 菜单背景遮罩 -->
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="visible"
        class="fixed inset-0 bg-black/20 dark:bg-black/40"
        style="z-index: 9998"
        @click="handleClose"
      ></div>
    </Transition>
  </Teleport>

  <!-- 菜单弹窗 -->
  <Teleport to="body">
    <Transition name="slide">
      <div
        v-if="visible"
        class="fixed bg-white dark:bg-neutral-800 rounded-xl shadow-lg overflow-hidden min-w-[160px]"
        style="z-index: 9999"
        :style="menuStyle"
      >
        <button
          v-for="item in optionList"
          :key="item.id"
          class="w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-neutral-700 transition flex items-center gap-2 text-gray-800 dark:text-gray-100"
          @click="handleItemClick(item)"
        >
          <span>{{ item.title }}</span>
        </button>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import type { CSSProperties } from 'vue'

type OptionItem = {
  id: string
  title: string
}

defineProps<{
  optionList: OptionItem[]
  menuStyle?: CSSProperties
  visible: boolean
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  selected: [id: string]
}>()

const handleClose = () => {
  emit('update:visible', false)
}

function handleItemClick(option: OptionItem) {
  emit('selected', option.id)
  handleClose()
}
</script>

<style scoped>
/* 遮罩层淡入淡出 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 菜单弹窗滑动动画 */
.slide-enter-active,
.slide-leave-active {
  transition: all 0.2s ease;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.95);
}

.slide-enter-to,
.slide-leave-from {
  opacity: 1;
  transform: translateY(0) scale(1);
}
</style>

<template>
  <div>
    <h2 class="text-4xl mb-4 text-gray-800 dark:text-gray-100">设置</h2>

    <div v-for="group in settingsSchema" :key="group.id" class="font-medium">
      <div v-if="group.group" class="pb-2 ml-3 text-gray-500 text-sm">{{ group.group }}</div>

      <div
        class="text-gray-800 dark:text-gray-100 bg-white dark:bg-neutral-800 mb-6 rounded-2xl p-2"
      >
        <div v-for="settingItem in group.items" :key="settingItem.key" class="px-2">
          <div class="flex justify-between">
            <h3 class="py-3">{{ settingItem.title }}</h3>
            <component
              :is="componentMap[settingItem.type]"
              :setting-item-key="settingItem.key"
              :setting-option="settingItem.options"
              :group-id="group.id"
              class="inline-flex items-center"
              @click="handleSettingClick"
            />
          </div>
        </div>
      </div>
    </div>
    <!-- 隐藏的文件输入（用于导入，Hidden file input for import） -->
    <input ref="fileInput" type="file" accept=".ics" class="hidden" @change="handleFileChange" />
  </div>
</template>

<script setup lang="ts">
import { settingsSchema } from '@/config/settingsSchema'
import { useEventStore } from '@/stores/useEventStore'
import SettingSelection from '@/components/setting/SettingSelection.vue'
import SettingSwitch from '@/components/setting/SettingSwitch.vue'
import SettingInput from '@/components/setting/SettingInput.vue'
import SettingRouterLink from '@/components/setting/SettingRouterLink.vue'
import SettingButton from '@/components/setting/SettingButton.vue'
import { ref } from 'vue'

/** 组件与设置类型的映射 */
const componentMap = {
  selection: SettingSelection,
  switch: SettingSwitch,
  input: SettingInput,
  routerLink: SettingRouterLink,
  button: SettingButton,
}

const eventStore = useEventStore()
const fileInput = ref<HTMLInputElement | null>(null)

/** 处理设置项点击事件 */
function handleSettingClick(action?: string) {
  if (action === 'export') {
    handleExport()
  } else if (action === 'import') {
    fileInput.value?.click()
  }
}

/** 导出日程数据 */
function handleExport() {
  const icsData = eventStore.exportEvents()
  const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', `calendar_export_${new Date().toISOString().slice(0, 10)}.ics`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

/** 处理文件导入 */
async function handleFileChange(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    const file = target.files[0]
    if (file) {
      try {
        const text = await file.text()
        const count = eventStore.importEvents(text)
        alert(`成功导入 ${count} 个事件`)
      } catch (error) {
        const message = error instanceof Error ? error.message : '未知错误'
        alert(`导入失败：${message}`)
      } finally {
        // 清理输入框
        target.value = ''
      }
    }
  }
}
</script>

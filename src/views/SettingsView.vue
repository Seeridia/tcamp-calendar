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
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { settingsSchema } from '@/config/settingsSchema'

import SettingSelection from '@/components/setting/SettingSelection.vue'
import SettingSwitch from '@/components/setting/SettingSwitch.vue'
import SettingInput from '@/components/setting/SettingInput.vue'
import SettingRouterLink from '@/components/setting/SettingRouterLink.vue'

// Component 和 设置类型 的映射
const componentMap = {
  selection: SettingSelection,
  switch: SettingSwitch,
  input: SettingInput,
  routerLink: SettingRouterLink,
}
</script>

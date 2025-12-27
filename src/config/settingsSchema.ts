type BaseSettingItem = {
  key: string
  title: string
}

export type SettingItemType =
  | (BaseSettingItem & {
      type: 'selection'
      options: {
        items: { label: string; value: string | number | boolean }[]
      }
    })
  | (BaseSettingItem & {
      type: 'switch'
      options?: Record<string, never>
    })
  | (BaseSettingItem & {
      type: 'input'
      options?: {
        placeholder?: string
      }
    })
  | (BaseSettingItem & {
      type: 'routerLink'
      options: {
        to: string
      }
    })
  | (BaseSettingItem & {
      type: 'button'
      options?: {
        label?: string
        action?: string
      }
    })

export interface SettingsGroup {
  group: string
  id: string
  items: SettingItemType[]
}

export const settingsSchema: SettingsGroup[] = [
  {
    group: '数据管理',
    id: 'data',
    items: [
      {
        key: 'manageAccounts',
        title: '日程账号管理',
        type: 'routerLink',
        options: {
          to: '/settings/manageAccounts',
        },
      },
      {
        key: 'import',
        title: '导入 ICS 数据',
        type: 'button',
        options: {
          label: '导入',
          action: 'import',
        },
      },
      {
        key: 'export',
        title: '导出 ICS 数据',
        type: 'button',
        options: {
          label: '导出',
          action: 'export',
        },
      },
    ],
  },
  {
    group: '月盘设置',
    id: 'display',
    items: [
      {
        key: 'startDayOfWeek',
        title: '一周的起始天',
        type: 'selection',
        options: {
          items: [
            { label: '星期日', value: 0 },
            { label: '星期一', value: 1 },
          ],
        },
      },
      {
        key: 'timeFormatHour',
        title: '时间格式',
        type: 'selection',
        options: {
          items: [
            { label: '12小时制', value: '12' },
            { label: '24小时制', value: '24' },
          ],
        },
      },
    ],
  },
  {
    group: '界面',
    id: 'interface',
    items: [
      {
        key: 'theme',
        title: '主题',
        type: 'selection',
        options: {
          items: [
            { label: '浅色', value: 'light' },
            { label: '深色', value: 'dark' },
            { label: '跟随系统', value: 'system' },
          ],
        },
      },
      {
        key: 'language',
        title: '语言',
        type: 'selection',
        options: {
          items: [
            { label: '简体中文', value: 'zh-CN' },
            { label: 'English', value: 'en' },
          ],
        },
      },
    ],
  },
  {
    group: '通知',
    id: 'reminder',
    items: [
      {
        key: 'enabled',
        title: '启用提醒',
        type: 'switch',
      },
      {
        key: 'minutesBefore',
        title: '默认提前提醒时间',
        type: 'selection',
        options: {
          items: [
            { label: '开始时', value: 0 },
            { label: '5 分钟前', value: 5 },
            { label: '10 分钟前', value: 10 },
            { label: '15 分钟前', value: 15 },
            { label: '30 分钟前', value: 30 },
            { label: '1 小时前', value: 60 },
            { label: '1 天前', value: 1440 },
            { label: '1 周前', value: 10080 },
          ],
        },
      },
      {
        key: 'allDayEventReminderTime',
        title: '全天事件提醒时间',
        type: 'input',
        options: {
          placeholder: 'HH:MM',
        },
      },
    ],
  },
  {
    group: '其他',
    id: 'other',
    items: [
      {
        key: 'about',
        title: '关于应用',
        type: 'routerLink',
        options: {
          to: '/about',
        },
      },
    ],
  },
]

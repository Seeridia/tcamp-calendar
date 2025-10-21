// src/config/settingsSchema.ts

export type SettingItemType =
  | {
      key: string
      title: string
      type: 'selection'
      options: string[]
    }
  | {
      key: string
      title: string
      type: 'switch'
    }
  | {
      key: string
      title: string
      type: 'input'
      placeholder?: string
    }
  | {
      key: string
      title: string
      type: 'routerLink'
      to: string
    }

export interface SettingsGroup {
  group: string
  id: string
  items: SettingItemType[]
}

export const settingsSchema: SettingsGroup[] = [
  {
    group: '',
    id: '',
    items: [
      {
        key: 'manageAccounts',
        title: '日程账号管理',
        type: 'routerLink',
        to: '/settings/manageAccounts',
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
        options: ['0', '1'],
      },
      {
        key: 'timeFormatHour',
        title: '时间格式',
        type: 'selection',
        options: ['12', '24'],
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
        options: ['light', 'dark', 'system'],
      },
      {
        key: 'language',
        title: '语言',

        type: 'selection',
        options: ['zh-CN', 'en'],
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
        options: [
          '开始前',
          '5 分钟前',
          '10 分钟前',
          '15 分钟前',
          '30 分钟前',
          '1 小时前',
          '1 天前',
          '2 天前',
          '1 周前',
        ],
      },
      {
        key: 'allDayEventReminderTime',
        title: '全天事件提醒时间',
        type: 'input',
        placeholder: 'HH:MM',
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
        to: '/about',
      },
    ],
  },
]

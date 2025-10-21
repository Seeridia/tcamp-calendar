type BaseSettingItem = {
  key: string
  title: string
}

export type SettingItemType =
  | (BaseSettingItem & {
      type: 'selection'
      options: {
        format: string | string[]
      }
    })
  | (BaseSettingItem & {
      type: 'switch'
      options?: Record<string, never> // 空对象类型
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
        options: {
          to: '/settings/manageAccounts',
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
          format: ['星期日', '星期一'],
        },
      },
      {
        key: 'timeFormatHour',
        title: '时间格式',
        type: 'selection',
        options: {
          format: ['12', '24'],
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
          format: ['light', 'dark', 'system'],
        },
      },
      {
        key: 'language',
        title: '语言',
        type: 'selection',
        options: {
          format: ['zh-CN', 'en'],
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
          format: [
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

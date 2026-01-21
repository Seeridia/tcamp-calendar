---
layout: cover
theme: penguin
title: tcamp-calendar 产品报告
info: |
  腾讯青科实训作业：日历应用
  关键词：多视图、订阅同步、可扩展架构
transition: slide-left
mdc: true
aspectRatio: 16/9
---

# tcamp-calendar 产品报告

轻量日历管理应用

- 多视图浏览
- 事件管理与订阅
- 个性化设置与移动端适配

---

## layout: center

# 目录

<div class="grid grid-cols-2 gap-6 text-lg mt-6">
  <div class="space-y-2">
    <div class="px-4 py-2 rounded-lg bg-slate-100/80">问题与目标</div>
    <div class="px-4 py-2 rounded-lg bg-slate-100/80">核心场景</div>
    <div class="px-4 py-2 rounded-lg bg-slate-100/80">视觉展示</div>
  </div>
  <div class="space-y-2">
    <div class="px-4 py-2 rounded-lg bg-slate-100/80">能力地图与设计</div>
    <div class="px-4 py-2 rounded-lg bg-slate-100/80">架构与技术亮点</div>
    <div class="px-4 py-2 rounded-lg bg-slate-100/80">现状与展望</div>
  </div>
</div>

---

# 问题与目标

<div class="grid grid-cols-3 gap-6 mt-6">
  <div class="p-5 rounded-xl bg-slate-100/70">
    <div class="text-sm opacity-70">问题</div>
    <div class="text-lg mt-2">日程分散在多来源，难以统一管理与快速查找</div>
  </div>
  <div class="p-5 rounded-xl bg-slate-100/70">
    <div class="text-sm opacity-70">目标</div>
    <div class="text-lg mt-2">做一款轻量但功能完整的个人日历应用</div>
  </div>
  <div class="p-5 rounded-xl bg-slate-100/70">
    <div class="text-sm opacity-70">定位</div>
    <div class="mt-2 space-y-1 text-base">
      <div>多视图快速看清安排</div>
      <div>订阅与本地统一管理</div>
      <div>可扩展、易维护架构</div>
    </div>
  </div>
</div>

---

# 核心场景

<div class="grid grid-cols-3 gap-6 mt-6">
  <div class="p-5 rounded-xl bg-slate-100/70">
    <div class="text-sm opacity-70">场景 1</div>
    <div class="text-lg mt-2">快速浏览整月安排，判断空档与冲突</div>
  </div>
  <div class="p-5 rounded-xl bg-slate-100/70">
    <div class="text-sm opacity-70">场景 2</div>
    <div class="text-lg mt-2">周内精细排期，按时间段微调日程</div>
  </div>
  <div class="p-5 rounded-xl bg-slate-100/70">
    <div class="text-sm opacity-70">场景 3</div>
    <div class="text-lg mt-2">搜索历史事件，统一管理订阅与本地日历</div>
  </div>
</div>

---

# 视觉展示：场景 1 · 月视图

<div class="left-12 right-12 text-sm opacity-80">
日历全局视角 · 日期网格清晰分区 · 主题切换即时生效 · 事件颜色高辨识度
</div>

<div class="flex justify-center items-end gap-8 mt-4">
  <div class="flex flex-col items-center">
    <img src="/images/月视图（浅色）.jpg" class="h-[55vh] object-contain rounded-xl" />
    <span class="mt-2 text-sm opacity-70">浅色模式</span>
  </div>
  <div class="flex flex-col items-center">
    <img src="/images/月视图（深色）.jpg" class="h-[55vh] object-contain rounded-xl" />
    <span class="mt-2 text-sm opacity-70">深色模式</span>
  </div>
</div>

---

# 视觉展示：场景 2 · 周视图 & 日视图

<div class="left-12 right-12 text-sm opacity-80">
时间轴视角 · 当前时间指示线 · 事件块按时间段渲染 · 单日聚焦精细管理
</div>

<div class="flex justify-center items-end gap-8 mt-4">
  <div class="flex flex-col items-center">
    <img src="/images/周视图.jpg" class="h-[55vh] object-contain rounded-xl" />
    <span class="mt-2 text-sm opacity-70">周视图</span>
  </div>
  <div class="flex flex-col items-center">
    <img src="/images/日视图.jpg" class="h-[55vh] object-contain rounded-xl" />
    <span class="mt-2 text-sm opacity-70">日视图</span>
  </div>
</div>

---

# 视觉展示：场景 3 · 搜索 & 日历账号管理

<div class="left-12 right-12 text-sm opacity-80">
关键词检索 · 快速定位目标日程 · 本地与订阅日历统一管理 · 同步状态可视化
</div>

<div class="flex justify-center items-end gap-8 mt-4">
  <div class="flex flex-col items-center">
    <img src="/images/搜索日程.jpg" class="h-[55vh] object-contain rounded-xl" />
    <span class="mt-2 text-sm opacity-70">搜索日程</span>
  </div>
  <div class="flex flex-col items-center">
    <img src="/images/日历账号管理页.jpg" class="h-[55vh] object-contain rounded-xl" />
    <span class="mt-2 text-sm opacity-70">账号管理</span>
  </div>
</div>

---

# 视觉展示：补全体验 · 添加日程 & 设置

<div class="left-12 right-12 text-sm opacity-80">
表单结构清晰 · 全天事件与颜色选择 · 主题语言切换 · 偏好设置持久化
</div>

<div class="flex justify-center items-end gap-8 mt-4">
  <div class="flex flex-col items-center">
    <img src="/images/添加日程.jpg" class="h-[55vh] object-contain rounded-xl" />
    <span class="mt-2 text-sm opacity-70">添加日程</span>
  </div>
  <div class="flex flex-col items-center">
    <img src="/images/设置页.jpg" class="h-[55vh] object-contain rounded-xl" />
    <span class="mt-2 text-sm opacity-70">设置</span>
  </div>
</div>

---

# 能力地图与设计

<div class="grid grid-cols-2 gap-6 mt-6">
  <div class="p-4 rounded-xl bg-slate-100/70">
    <div class="text-sm opacity-70">时间与视图</div>
    <div class="mt-2">月/周/日多视图 + 时间轴指示</div>
    <div class="mt-2">跨天事件与全天事件正确渲染</div>
  </div>
  <div class="p-4 rounded-xl bg-slate-100/70">
    <div class="text-sm opacity-70">事件与检索</div>
    <div class="mt-2">完整 CRUD + 事件详情弹窗</div>
    <div class="mt-2">关键词搜索快速定位历史日程</div>
  </div>
  <div class="p-4 rounded-xl bg-slate-100/70">
    <div class="text-sm opacity-70">订阅与交换</div>
    <div class="mt-2">iCal 订阅同步 + 状态提示</div>
    <div class="mt-2">iCal 导入/导出便于迁移</div>
  </div>
  <div class="p-4 rounded-xl bg-slate-100/70">
    <div class="text-sm opacity-70">个性化与适配</div>
    <div class="mt-2">主题/语言/周起始日/24 小时制</div>
    <div class="mt-2">移动端适配与返回键逻辑</div>
  </div>
</div>

---

# 设计原则与分层

- 视图层：Month/Week/Day/Search/Settings/EventForm
- 布局层：MainLayout / SimpleLayout
- 状态层：Pinia（事件/日历/视图/设置）
- 工具层：iCal 解析、配置合并、日期工具

**设计原则**：业务逻辑集中在 Store，视图只负责展示与交互

---

# 关键数据流（事件）

1. 表单提交 -> 写入 `useEventStore.events`
2. 构建按日期索引 `eventsIndex`
3. 根据可见日历生成 `visibleEventsIndex`
4. 视图按需获取 `getEventsByDate`/`getEventsBetween`
5. 订阅同步 -> 替换对应日历事件集合

---

# 软件架构图

<div class="origin-top">
<div class="text-sm opacity-80 mb-2">从视图到工具层逐级收敛，外部订阅与原生能力在边界层接入</div>
```mermaid
flowchart LR
    subgraph Views["UI Views"]
        V["Month / Week / Day / Search / Settings / Form"]
    end

    subgraph Middle[" "]
        Layout["Layout<br/>Main / Simple"]
        Composables["Composables<br/>Theme / Language"]
    end

    subgraph Stores["Stores (Pinia)"]
        S["Event / Account<br/>View / Settings"]
    end

    subgraph Utils["Utils / Models"]
        U["ical.ts / configMerge.ts / models/*.ts"]
    end

    subgraph External["External / Native"]
        E["iCal 订阅源 / Capacitor"]
    end

    Views -->|Vue Router| Middle
    Middle --> Stores
    Stores --> Utils
    Utils --> External

````
</div>

---

# 技术亮点 1：事件索引与可见性过滤

**核心思路**：按日期预计算索引，视图只取需要的数据

```ts
// useEventStore.ts
const eventsIndex = computed(() => {
  const index: Record<string, CalendarEvent[]> = {}
  events.value.forEach((event) => {
    const start = dayjs(event.start).startOf('day')
    const end = dayjs(event.end).startOf('day')
    let current = start
    while (current.isBefore(end) || current.isSame(end, 'day')) {
      const dateStr = current.format('YYYY-MM-DD')
      if (!index[dateStr]) index[dateStr] = []
      index[dateStr].push(event)
      current = current.add(1, 'day')
    }
  })
  return index
})
````

**价值**：渲染更快、跨天事件展示准确

---

# 技术亮点 2：订阅同步增量机制

**核心思路**：利用 HTTP 缓存头做增量同步

```ts
// useEventStore.ts
const headers: Record<string, string> = {}
if (calendar.etag) headers['If-None-Match'] = calendar.etag
if (calendar.lastModified) headers['If-Modified-Since'] = calendar.lastModified

const response = await fetch(requestUrl, { headers })
if (response.status === 304) {
  accountStore.updateCalendar(calendarId, {
    status: 'idle',
    lastSyncAt: new Date().toISOString(),
  })
  return 0
}
```

**价值**：降低网络与解析成本

---

# 技术亮点 3：iCal 解析与时间规范化

**核心思路**：补齐结束时间，处理全天事件

```ts
// ical.ts
const startDate = event.startDate.toJSDate()
let endDate = event.endDate?.toJSDate()
const isAllDay = event.startDate.isDate

if (!endDate) {
  const duration = event.duration
  if (duration) {
    const endTime = event.startDate.clone()
    endTime.addDuration(duration)
    endDate = endTime.toJSDate()
  } else {
    endDate = startDate
  }
}

if (isAllDay && dayjs(endDate).isSame(startDate, 'day')) {
  endDate = dayjs(startDate).endOf('day').toDate()
}
```

**价值**：保证排序、展示、导出一致性

---

# 技术亮点 4：状态持久化与日期恢复

**核心思路**：持久化时序列化，反序列化恢复 Date

```ts
// useEventStore.ts
persist: {
  serializer: {
    serialize: JSON.stringify,
    deserialize: (str: string) => {
      const data = JSON.parse(str)
      if (data.events) {
        data.events = data.events.map((e: any) => ({
          ...e,
          start: new Date(e.start),
          end: new Date(e.end),
        }))
      }
      return data
    },
  },
},
```

**价值**：重启后仍能正确计算日期与渲染

---

# 技术亮点 5：主题与语言联动

```ts
// useTheme.ts
watch(
  () => settingsStore.settingConfig?.interface?.theme,
  (newTheme) => {
    if (newTheme === 'system') mode.value = 'auto'
    else if (newTheme === 'dark' || newTheme === 'light') mode.value = newTheme
  },
  { immediate: true },
)
```

```ts
// useLanguage.ts
watch(
  () => settingsStore.settingConfig?.interface?.language,
  (newLang) => {
    const lang = newLang === 'en' ? 'en' : 'zh-CN'
    document.documentElement.lang = lang
    dayjs.locale(lang === 'en' ? 'en' : 'zh-cn')
  },
  { immediate: true },
)
```

**价值**：无需刷新即可切换主题与语言

---

# 现状与展望

<div class="grid grid-cols-2 gap-6 mt-6">
  <div class="p-5 rounded-xl bg-slate-100/70">
    <div class="text-sm opacity-70">现状</div>
    <ul class="mt-2 space-y-1">
      <li>多视图与事件管理完善</li>
      <li>iCal 订阅同步可用</li>
      <li>设置持久化与移动端适配已完成</li>
    </ul>
  </div>
  <div class="p-5 rounded-xl bg-slate-100/70">
    <div class="text-sm opacity-70">后续方向</div>
    <ul class="mt-2 space-y-1">
      <li>重复规则（RRULE）支持</li>
      <li>自动同步与冲突处理</li>
      <li>提醒与通知系统</li>
      <li>更完善的导入导出策略</li>
    </ul>
  </div>
</div>

---

# Thanks

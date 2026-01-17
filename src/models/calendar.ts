export type CalendarType = 'local' | 'subscription'

export interface CalendarAccount {
  id: string
  name: string
  color: string
  isVisible: boolean
  type: CalendarType
  url?: string
  refreshMinutes?: number
  lastSyncAt?: string
  etag?: string
  lastModified?: string
  status?: 'idle' | 'syncing' | 'error'
  error?: string
}

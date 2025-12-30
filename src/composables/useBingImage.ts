import { computed } from 'vue'
import { useFetch, useStorage } from '@vueuse/core'

const BING_IMAGE_FETCH_URL = 'https://api.xygeng.cn/bing'

export type ImageInfoType = {
  url: string
  title: string
  copyright: string
}

/**
 * Bing 每日图片获取 Composable
 * 基于 VueUse 的 useFetch 和 useStorage 实现，提供响应式数据和持久化缓存
 */
export function useBingImage() {
  // 使用 useStorage 缓存图片信息，有效期逻辑可在组件启动时判断
  const cachedImage = useStorage<ImageInfoType>('bing-image-cache', {
    url: '',
    title: '',
    copyright: '',
  })

  const cacheTime = useStorage<number>('bing-image-cache-time', 0)
  const isCacheValid = computed(() => {
    const now = Date.now()
    return now - cacheTime.value < 24 * 60 * 60 * 1000
  })

  // 使用 useFetch 获取数据，不立即执行，只有在缓存无效时执行
  const { execute, data, onFetchResponse } = useFetch(BING_IMAGE_FETCH_URL, {
    immediate: false,
    afterFetch(ctx) {
      if (ctx.data?.data) {
        const result = ctx.data.data
        return {
          ...ctx,
          data: {
            url: result.urls[0],
            title: result.title,
            copyright: result.copyright,
          }
        }
      }
      return ctx
    }
  }).json()

  onFetchResponse(() => {
    if (data.value) {
      cachedImage.value = data.value
      cacheTime.value = Date.now()
    }
  })

  /**
   * 获取 Bing 图片 URL
   */
  async function fetchImageUrl() {
    if (!isCacheValid.value || !cachedImage.value.url) {
      await execute()
    }
  }

  return {
    imageInfo: cachedImage,
    fetchImageUrl,
  }
}

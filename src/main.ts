import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { App as CapacitorApp } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'

import App from './App.vue'
import router from './router'

const app = createApp(App)
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(pinia)
app.use(router)

router.isReady().then(() => {
  if (Capacitor.isNativePlatform()) {
    CapacitorApp.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack) {
        router.back()
        return
      }

      CapacitorApp.exitApp()
    })
  }

  app.mount('#app')
})

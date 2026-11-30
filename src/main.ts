import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { router } from './router/index.ts'
import { registerOfflineIcons } from './icons-offline'

registerOfflineIcons()
createApp(App).use(router).mount('#app')

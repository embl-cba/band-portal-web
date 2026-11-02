import { createApp } from 'vue'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import './style.css'
import App from './App.vue'
import { router } from './router.js'
import { initSession } from './session.js'

initSession(router)
createApp(App).use(router).mount('#app')

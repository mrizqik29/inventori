import { createApp, reactive } from 'vue'
import App from './App.vue'
import router from './router'


const app = createApp(App)

app.config.globalProperties.$auth = reactive({
  isAuthenticated: false,
})
app.use(router)
app.mount('#app')

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { onAuthStateChanged } from 'firebase/auth'

import './assets/main.css'

import App from './App.vue'
import router from './router'
import { auth } from './firebase'
import { useUserStore } from './stores/userStore'

const app = createApp(App)
app.use(createPinia())

const userStore = useUserStore()
let mounted = false

// wait for firebase to tell us who's logged in before the router runs
onAuthStateChanged(auth, (user) => {
  userStore.setUser(user)
  if (!mounted) {
    app.use(router)
    app.mount('#app')
    mounted = true
  }
})

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { onAuthStateChanged } from 'firebase/auth'

import './assets/main.css'

import App from './App.vue'
import router from './router'
import { auth } from './firebase.ts'
import { useUserStore } from './stores/userStore'
import { useExerciseStore } from './stores/exerciseStore'
import { useWorkoutStore } from './stores/workoutStore'
import { usePersonalRoutineStore } from './stores/personalRoutineStore'

const app = createApp(App)
app.use(createPinia())

const userStore = useUserStore()
const exerciseStore = useExerciseStore()
const workoutStore = useWorkoutStore()
const personalRoutineStore = usePersonalRoutineStore()
let mounted = false

// wait for firebase to tell us who's logged in before the router runs
onAuthStateChanged(auth, (user) => {
  userStore.setUser(user)
  workoutStore.setUser(user)
  personalRoutineStore.setUser(user)
  if (user) exerciseStore.init()
  if (!mounted) {
    app.use(router)
    app.mount('#app')
    mounted = true
  }
})

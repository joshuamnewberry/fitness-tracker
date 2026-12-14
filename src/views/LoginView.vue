<script setup lang="ts">
import { watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/userStore'

const userStore = useUserStore()
const route = useRoute()
const router = useRouter()

// once signed in, go back to the page they were trying to reach
watch(
  () => userStore.user,
  (user) => {
    if (user) {
      const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
      router.push(redirect)
    }
  },
)
</script>

<template>
  <h1>Login</h1>
  <p>Sign in to plan, log, and track your workouts.</p>
  <button @click="userStore.withGoogle()">Sign in with Google</button>
  <p
  v-if="userStore.message"
  role="alert"
  aria-live="assertive"
>
  {{ userStore.message }}
</p>

</template>

<script setup lang="ts">
import { useUserStore } from '@/stores/userStore'

const userStore = useUserStore()
</script>

<template>
  <h1>Dashboard</h1>
  <p>Welcome, {{ userStore.user?.displayName }}!</p>
  <p>Quick summary: recent workouts, this week's count, shortcut to log a workout.</p>
</template>

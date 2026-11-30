<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/userStore'

const userStore = useUserStore()
const router = useRouter()

async function logout() {
  await userStore.logout()
  router.push('/login')
}
</script>

<template>
  <nav>
    <RouterLink to="/" class="brand">Fitness Tracker</RouterLink>
    <div v-if="userStore.user" class="links">
      <RouterLink to="/">Dashboard</RouterLink>
      <RouterLink to="/log">Log Workout</RouterLink>
      <RouterLink to="/history">History</RouterLink>
      <RouterLink to="/routines">Routines</RouterLink>
      <RouterLink to="/exercises">Exercises</RouterLink>
      <RouterLink to="/progress">Progress</RouterLink>
    </div>
    <div class="account">
      <template v-if="userStore.user">
        <span>{{ userStore.user.displayName ?? userStore.user.email }}</span>
        <button @click="logout">Sign Out</button>
      </template>
      <RouterLink v-else to="/login">Login</RouterLink>
    </div>
  </nav>
</template>

<style scoped>
nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space);
  padding: var(--space);
  background: var(--color-nav);
  color: var(--color-nav-text);
}

nav a {
  color: var(--color-nav-text);
  text-decoration: none;
}

nav a.router-link-exact-active {
  font-weight: bold;
  text-decoration: underline;
}

.brand {
  font-weight: bold;
  font-size: 1.2rem;
}

.links,
.account {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space);
}

.account {
  margin-left: auto;
}
</style>

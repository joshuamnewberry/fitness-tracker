<script setup lang="ts"></script>

<template>
  <nav>
    <RouterLink to="/" class="brand">Fitness Tracker</RouterLink>
    <div class="links">
      <RouterLink to="/">Dashboard</RouterLink>
      <RouterLink to="/log">Log Workout</RouterLink>
      <RouterLink to="/history">History</RouterLink>
      <RouterLink to="/routines">Routines</RouterLink>
      <RouterLink to="/exercises">Exercises</RouterLink>
      <RouterLink to="/progress">Progress</RouterLink>
    </div>
    <!-- swaps to user name + logout once auth is in -->
    <div class="account">
      <RouterLink to="/login">Login</RouterLink>
      <RouterLink to="/signup">Sign Up</RouterLink>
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
  gap: var(--space);
}

.account {
  margin-left: auto;
}
</style>

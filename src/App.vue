<script setup lang="ts">
import NavBar from '@/components/NavBar.vue'
</script>

<template>
  <a href="#main-content" class="skip-link">Skip to main content</a>

  <NavBar />

  <main id="main-content" tabindex="-1">
    <RouterView />
  </main>
</template>

<style scoped>
main {
  width: min(100%, var(--content-width));
  margin: 0 auto;
  padding: var(--space);
}
</style>

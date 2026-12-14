<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/userStore'

const userStore = useUserStore()
const router = useRouter()
const menuOpen = ref(false)

function toggleMenu() {
  menuOpen.value = !menuOpen.value
}

function closeMenu() {
  menuOpen.value = false
}

async function logout() {
  closeMenu()
  await userStore.logout()
  router.push('/login')
}

// Close the mobile menu whenever navigation occurs.
watch(
  () => router.currentRoute.value.fullPath,
  () => closeMenu(),
)
</script>

<template>
  <nav aria-label="Primary navigation">
    <div class="nav-shell">
      <RouterLink to="/" class="brand" @click="closeMenu">
        Fitness Tracker
      </RouterLink>

      <button
        type="button"
        class="menu-toggle"
        :aria-expanded="menuOpen"
        aria-controls="primary-menu"
        @click="toggleMenu"
      >
        <span aria-hidden="true">
          {{ menuOpen ? '×' : '☰' }}
        </span>

        <span>{{ menuOpen ? 'Close' : 'Menu' }}</span>
      </button>

      <div
        id="primary-menu"
        class="nav-menu"
        :class="{ open: menuOpen }"
      >
        <div v-if="userStore.user" class="links">
          <RouterLink to="/" @click="closeMenu">Dashboard</RouterLink>
          <RouterLink to="/log" @click="closeMenu">Log Workout</RouterLink>
          <RouterLink to="/history" @click="closeMenu">History</RouterLink>
          <RouterLink to="/routines" @click="closeMenu">Routines</RouterLink>
          <RouterLink to="/exercises" @click="closeMenu">Exercises</RouterLink>
          <RouterLink to="/progress" @click="closeMenu">Progress</RouterLink>
        </div>

        <div class="account">
          <template v-if="userStore.user">
            <span class="account-name">
              {{ userStore.user.displayName ?? userStore.user.email }}
            </span>

            <button type="button" @click="logout">Sign Out</button>
          </template>

          <RouterLink v-else to="/login" @click="closeMenu">
            Login
          </RouterLink>
        </div>
      </div>
    </div>
  </nav>
</template>

<style scoped>
nav {
  padding: var(--space);
  background: var(--color-nav);
  color: var(--color-nav-text);
}

.nav-shell {
  display: flex;
  align-items: center;
  width: min(100%, var(--content-width));
  margin: 0 auto;
  gap: var(--space);
}

nav a {
  color: var(--color-nav-text);
  text-decoration: none;
}

nav a:hover {
  text-decoration: underline;
}

nav a.router-link-exact-active:not(.brand) {
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 0.3rem;
}

.brand {
  flex-shrink: 0;
  font-size: 1.2rem;
  font-weight: 700;
}

.nav-menu {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--space);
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

.account-name {
  max-width: 16rem;
  overflow-wrap: anywhere;
}

.menu-toggle {
  display: none;
  margin-left: auto;
  border: 1px solid var(--color-nav-text);
  background: transparent;
  color: var(--color-nav-text);
  font-weight: 600;
}

.menu-toggle span:first-child {
  font-size: 1.25rem;
line-height: 1;
}

@media (max-width: 720px) {
  .nav-shell {
    flex-wrap: wrap;
  }

  .menu-toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }

  .nav-menu {
    display: none;
    flex-basis: 100%;
    flex-direction: column;
    align-items: stretch;
    gap: 0;
  }

  .nav-menu.open {
    display: flex;
  }

  .links {
    flex-direction: column;
    align-items: stretch;
    gap: 0;
  }

  .links a,
  .account a {
    display: flex;
    align-items: center;
    min-height: 44px;
    padding: 0.55rem 0;
  }

  .account {
    align-items: flex-start;
    margin: 0.5rem 0 0;
    padding-top: 0.75rem;
    border-top: 1px solid rgba(255, 255, 255, 0.3);
  }
}
</style>

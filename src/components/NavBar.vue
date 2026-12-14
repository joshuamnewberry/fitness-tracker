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
  position: sticky;
  top: 0;
  z-index: 100;
  padding: 0.75rem var(--space);
  color: var(--color-nav-text);
  background: linear-gradient(
    115deg,
    var(--color-nav) 0%,
    var(--color-nav-end) 100%
  );
  box-shadow: 0 5px 18px rgba(15, 23, 42, 0.18);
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
  color: #ffffff;
}

.brand {
  flex-shrink: 0;
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: -0.025em;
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
  gap: 0.3rem;
}

.links a {
  padding: 0.5rem 0.65rem;
  border-radius: 7px;
  font-size: 0.92rem;
  transition:
    background-color 150ms ease,
    color 150ms ease;
}

.links a:hover {
  text-decoration: none;
  background: rgba(255, 255, 255, 0.1);
}

.links a.router-link-exact-active {
  color: #ffffff;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.17);
}

.account {
  margin-left: auto;
}

.account-name {
  max-width: 14rem;
  margin-right: 0.35rem;
  overflow-wrap: anywhere;
  color: rgba(255, 255, 255, 0.78);
  font-size: 0.85rem;
}

.account button {
  min-height: 38px;
  padding: 0.4rem 0.75rem;
  color: #ffffff;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.55);
  box-shadow: none;
}

.account button:hover {
  color: var(--color-nav);
  background: #ffffff;
  border-color: #ffffff;
  box-shadow: none;
}

.menu-toggle {
  display: none;
  margin-left: auto;
  color: var(--color-nav-text);
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.6);
  box-shadow: none;
}

.menu-toggle:hover {
  color: var(--color-nav);
  background: #ffffff;
  border-color: #ffffff;
  box-shadow: none;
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
    padding-top: 0.5rem;
  }

  .nav-menu.open {
    display: flex;
  }

  .links {
    flex-direction: column;
    align-items: stretch;
    gap: 0.2rem;
  }

  .links a,
  .account a {
    display: flex;
    align-items: center;
    min-height: 44px;
    padding: 0.6rem 0.75rem;
  }

  .account {
    align-items: flex-start;
    margin: 0.75rem 0 0;
    padding-top: 0.75rem;
    border-top: 1px solid rgba(255, 255, 255, 0.2);
  }

  .account-name {
    max-width: 100%;
    padding: 0.35rem 0;
  }
}
</style>

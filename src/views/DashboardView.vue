<script setup lang="ts">
import { useUserStore } from '@/stores/userStore'
import { useExerciseStore } from '@/stores/exerciseStore'

const userStore = useUserStore()
const exerciseStore = useExerciseStore()
</script>

<template>
  <section class="dashboard">
    <header class="dashboard-header">
      <h1>Welcome, {{ userStore.user?.displayName?.split(' ')[0] }}!</h1>
      <RouterLink :to="{ name: 'log' }" class="btn-primary">+ Log workout</RouterLink>
    </header>

    <div class="card">
      <h2>Start a routine</h2>
      <p v-if="!exerciseStore.routines.length" class="muted">No routines yet.</p>
      <ul v-else class="workout-list">
        <li v-for="r in exerciseStore.routines" :key="r.id">
          <div>
            <strong>{{ r.name }}</strong>
            <span class="muted"> · {{ r.exercises.length }} exercises</span>
          </div>
          <RouterLink :to="{ name: 'log', query: { routine: r.id } }">Start</RouterLink>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped lang="scss">
$radius: 8px;
$muted-color: #666;
$divider-color: #eee;

@mixin flex-between {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
}

.dashboard {
  display: flex;
  flex-direction: column;
  gap: var(--space);

  &-header {
    @include flex-between;
    align-items: center;
    gap: var(--space);

    h1 {
      margin: 0;
    }
  }
}

.btn-primary {
  background: var(--color-accent);
  color: #fff;
  padding: 0.6rem 1.2rem;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 600;
}

.card {
  background: #fff;
  border-radius: $radius;
  padding: var(--space);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);

  h2 {
    margin: 0 0 0.5rem;
    font-size: 1.2rem;
  }
}

.muted {
  color: $muted-color;
  font-size: 0.9rem;
}

.workout-list {
  list-style: none;
  margin: 0;
  padding: 0;

  li {
    @include flex-between;
    gap: 0.25rem;
    padding: 0.75rem 0;
    border-top: 1px solid $divider-color;
  }
}
</style>

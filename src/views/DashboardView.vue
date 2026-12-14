<script setup lang="ts">
import { useUserStore } from '@/stores/userStore'
import { computed } from 'vue'
import { useExerciseStore } from '@/stores/exerciseStore'
import { usePersonalRoutineStore } from '@/stores/personalRoutineStore'
import { useWorkoutStore } from '@/stores/workoutStore'
import StatTile from '@/components/StatTile.vue'

const userStore = useUserStore()
const exerciseStore = useExerciseStore()
const personalRoutineStore = usePersonalRoutineStore()
const workoutStore = useWorkoutStore()

// the user's own routines first, then the prebuilt ones
const routines = computed(() => [...personalRoutineStore.routines, ...exerciseStore.routines])
</script>

<template>
  <section class="dashboard">
    <header class="dashboard-header">
      <h1>Welcome, {{ userStore.user?.displayName?.split(' ')[0] }}!</h1>
      <RouterLink :to="{ name: 'log' }" class="btn-primary">+ Log workout</RouterLink>
    </header>

    <!-- same numbers as the progress page -->
    <div class="stats">
      <StatTile label="Workouts this week" :value="workoutStore.workoutsThisWeek" />
      <StatTile
        label="Week streak"
        :value="workoutStore.weekStreak + (workoutStore.weekStreak === 1 ? ' week' : ' weeks')"
      />
      <StatTile label="Average workout" :value="workoutStore.averageDuration + ' min'" />
    </div>
    <RouterLink :to="{ name: 'progress' }">See all your progress</RouterLink>

    <div class="card">
      <h2>Start a routine</h2>
      <p v-if="!routines.length" class="muted">No routines yet.</p>
      <ul v-else class="workout-list">
        <li v-for="r in routines" :key="r.id">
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

.stats {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: var(--space);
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

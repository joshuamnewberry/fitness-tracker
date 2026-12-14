<script setup lang="ts">
import { computed } from 'vue'
import { useUserStore } from '@/stores/userStore'
import { useExerciseStore } from '@/stores/exerciseStore'
import { useWorkoutStore } from '@/stores/workoutStore'
import { usePersonalRoutineStore } from '@/stores/personalRoutineStore'
import StatTile from '@/components/StatTile.vue'

const userStore = useUserStore()
const exerciseStore = useExerciseStore()
const workoutStore = useWorkoutStore()
const personalRoutineStore = usePersonalRoutineStore()

// The workout store already orders workouts by date, newest first.
const recentWorkouts = computed(() => workoutStore.workouts.slice(0, 3))

function formatDate(date: string) {
  return new Date(`${date}T00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function routineName(routineId?: string) {
  if (!routineId) return null

  const allRoutines = [...exerciseStore.routines, ...personalRoutineStore.routines]
  return allRoutines.find((routine) => routine.id === routineId)?.name ?? null
}
</script>

<template>
  <section class="dashboard">
    <header class="dashboard-header">
      <div>
        <h1>Welcome, {{ userStore.user?.displayName?.split(' ')[0] }}!</h1>
        <p class="muted">Choose a routine or continue tracking your progress.</p>
      </div>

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

      <p v-if="!exerciseStore.loaded" class="muted">Loading routines...</p>

      <p v-else-if="!exerciseStore.routines.length" class="muted">
        No prebuilt routines are available yet.
      </p>

      <ul v-else class="workout-list">
        <li v-for="routine in exerciseStore.routines" :key="routine.id">
          <div>
            <strong>{{ routine.name }}</strong>
            <span class="muted"> · {{ routine.exercises.length }} exercises</span>
          </div>

          <RouterLink
            :to="{
              name: 'log',
              query: { routine: routine.id },
            }"
          >
            Start
          </RouterLink>
        </li>
      </ul>
    </div>

    <div class="card">
      <div class="card-heading">
        <h2>Recent workouts</h2>

        <RouterLink
          v-if="recentWorkouts.length > 0"
          :to="{ name: 'history' }"
          class="text-link"
        >
          View all
        </RouterLink>
      </div>

      <p v-if="!workoutStore.loaded" class="muted">
        Loading recent workouts...
      </p>

      <div v-else-if="recentWorkouts.length === 0" class="empty-state">
        <p>You have not logged a workout yet.</p>

        <RouterLink :to="{ name: 'log' }" class="text-link">
          Log your first workout
        </RouterLink>
      </div>

      <ul v-else class="recent-workout-list">
        <li v-for="workout in recentWorkouts" :key="workout.id">
          <div class="workout-details">
            <strong>{{ formatDate(workout.date) }}</strong>

            <span v-if="routineName(workout.routineId)" class="muted">
              {{ routineName(workout.routineId) }}
            </span>

            <span v-else class="muted">Custom workout</span>
          </div>

          <div class="workout-stats">
            <span>{{ workout.duration }} min</span>

            <span>
              {{ workout.exercises.length }}
              {{ workout.exercises.length === 1 ? 'exercise' : 'exercises' }}
            </span>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>
@media (max-width: 600px) {
  .dashboard-header {
    align-items: stretch;
    flex-direction: column;
  }

  .btn-primary {
    width: 100%;
    text-align: center;
  }

  .workout-list li,
  .recent-workout-list li {
    align-items: flex-start;
    flex-direction: column;
  }

  .workout-stats {
    justify-content: flex-start;
  }
}

<style scoped lang="scss">
$radius: var(--radius);
$muted-color: var(--color-muted);
$divider-color: var(--color-border);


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

    p {
      margin: 0.35rem 0 0;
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
  padding: clamp(1rem, 3vw, 1.5rem);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: $radius;
  box-shadow: var(--shadow-card);
  transition:
    box-shadow 150ms ease,
    transform 150ms ease;

  &:hover {
    box-shadow: var(--shadow-hover);
    transform: translateY(-1px);
  }

  h2 {
    margin: 0;
    color: var(--color-heading);
    font-size: 1.2rem;
  }
}


.card-heading {
  @include flex-between;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
}

.muted {
  color: $muted-color;
  font-size: 0.9rem;
}

.text-link {
  color: var(--color-accent);
  font-weight: 600;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
}

.workout-list,
.recent-workout-list {
  list-style: none;
  margin: 0;
  padding: 0;

  li {
    @include flex-between;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 0;
    border-top: 1px solid $divider-color;
  }
}

.workout-details {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.workout-stats {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.75rem;
  font-size: 0.9rem;

  span {
    color: var(--color-primary);
font-weight: 600;
background: var(--color-primary-soft);

    border-radius: 999px;
    padding: 0.25rem 0.65rem;
  }
}

.empty-state {
  padding: 1rem 0 0;

  p {
    margin: 0 0 0.4rem;
  }
}
</style>
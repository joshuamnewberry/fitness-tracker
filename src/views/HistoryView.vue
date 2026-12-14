<script setup lang="ts">
import { useExerciseStore } from '@/stores/exerciseStore'
import { useWorkoutStore } from '@/stores/workoutStore'
import { usePersonalRoutineStore } from '@/stores/personalRoutineStore'
import { formatStats } from '@/utils/format'

const exerciseStore = useExerciseStore()
const workoutStore = useWorkoutStore()
const personalRoutineStore = usePersonalRoutineStore()

// "2026-12-13" -> "Sun, Dec 13, 2026"
function formatDate(date: string) {
  return new Date(date + 'T00:00').toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function routineName(id?: string) {
  const routines = [...exerciseStore.routines, ...personalRoutineStore.routines]
  return routines.find((r) => r.id === id)?.name
}

async function remove(id: string) {
  if (confirm('Delete this workout?')) {
    await workoutStore.deleteWorkout(id)
  }
}
</script>

<template>
  <h1>Workout History</h1>

  <p v-if="!workoutStore.loaded">Loading workouts...</p>
  <p v-else-if="workoutStore.workouts.length === 0">
    No workouts yet. <RouterLink to="/log">Log your first one.</RouterLink>
  </p>

  <section v-for="workout in workoutStore.workouts" :key="workout.id">
    <h2>{{ formatDate(workout.date) }} - {{ workout.duration }} min</h2>
    <p v-if="routineName(workout.routineId)">Routine: {{ routineName(workout.routineId) }}</p>
    <ol>
      <li v-for="exercise in workout.exercises" :key="exercise.orderIndex">
        {{ exercise.name }}
        <span v-if="formatStats(exercise)"> - {{ formatStats(exercise) }}</span>
      </li>
    </ol>
    <p v-if="workout.notes">Notes: {{ workout.notes }}</p>
<button class="btn-danger" @click="remove(workout.id)">
  Delete
</button>
  </section>
</template>

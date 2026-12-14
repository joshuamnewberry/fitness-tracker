<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useExerciseStore } from '@/stores/exerciseStore'
import { useWorkoutStore } from '@/stores/workoutStore'
import { usePersonalRoutineStore } from '@/stores/personalRoutineStore'
import type { ExerciseEntryType, WorkoutType } from '@/types/fitness'

const exerciseStore = useExerciseStore()
const workoutStore = useWorkoutStore()
const personalRoutineStore = usePersonalRoutineStore()
const route = useRoute()

const allRoutines = computed(() => [...exerciseStore.routines, ...personalRoutineStore.routines])

// en-CA gives YYYY-MM-DD in local time (toISOString would use UTC)
const today = () => new Date().toLocaleDateString('en-CA')

const date = ref(today())
const duration = ref(45)
const notes = ref('')
const routineId = ref('')
const exercises = ref<ExerciseEntryType[]>([])
const exerciseToAdd = ref('')
const message = ref('')

function startFromRoutine() {
  const routine = allRoutines.value.find((r) => r.id === routineId.value)
  exercises.value = routine ? routine.exercises.map((e) => ({ ...e })) : []
}

// dashboard "Start" buttons link here with ?routine=<id>
function startFromLink() {
  const id = route.query.routine
  if (typeof id !== 'string' || !allRoutines.value.some((r) => r.id === id)) return false
  routineId.value = id
  startFromRoutine()
  return true
}

// routines may still be loading from firestore, so wait for them if needed
if (route.query.routine && !startFromLink()) {
  const stop = watch(allRoutines, () => {
    if (startFromLink()) stop()
  })
}

function addExercise() {
  const exercise = exerciseStore.allExercises.find((e) => e.id === exerciseToAdd.value)
  if (!exercise) return
  exercises.value.push({
    exerciseId: exercise.id,
    name: exercise.name,
    orderIndex: exercises.value.length,
  })
  exerciseToAdd.value = ''
}

function removeExercise(index: number) {
  exercises.value.splice(index, 1)
  exercises.value.forEach((e, i) => (e.orderIndex = i))
}

async function save() {
  const workout: Omit<WorkoutType, 'id'> = {
    date: date.value,
    duration: duration.value,
    notes: notes.value.trim(),
    exercises: exercises.value,
  }
  // firestore won't save undefined, so only add it if a routine was picked
  if (routineId.value) workout.routineId = routineId.value

  message.value = await workoutStore.addWorkout(workout)
  if (message.value === 'Workout saved!') {
    date.value = today()
    duration.value = 45
    notes.value = ''
    routineId.value = ''
    exercises.value = []
  }
}
</script>

<template>
  <h1>Log Workout</h1>

  <form @submit.prevent="save">
    <p>
      <label for="date">Date</label><br />
      <input id="date" type="date" v-model="date" required />
    </p>

    <p>
      <label for="duration">Duration (minutes)</label><br />
      <input id="duration" type="number" min="1" v-model.number="duration" required />
    </p>

    <p>
      <label for="routine">Start from a routine (optional)</label><br />
      <select id="routine" v-model="routineId" @change="startFromRoutine">
        <option value="">None</option>
        <optgroup label="Prebuilt">
          <option v-for="routine in exerciseStore.routines" :key="routine.id" :value="routine.id">
            {{ routine.name }}
          </option>
        </optgroup>
        <optgroup v-if="personalRoutineStore.routines.length > 0" label="My Routines">
          <option
            v-for="routine in personalRoutineStore.routines"
            :key="routine.id"
            :value="routine.id"
          >
            {{ routine.name }}
          </option>
        </optgroup>
      </select>
    </p>

    <h2>Exercises</h2>
    <p v-if="exercises.length === 0">No exercises added yet.</p>
    <ol>
      <li v-for="(exercise, index) in exercises" :key="index">
        {{ exercise.name }}
        <button type="button" @click="removeExercise(index)">Remove</button>
      </li>
    </ol>

    <p>
      <select v-model="exerciseToAdd">
        <option value="">Pick an exercise...</option>
        <optgroup
          v-for="(list, category) in exerciseStore.byCategory"
          :key="category"
          :label="String(category)"
        >
          <option v-for="exercise in list" :key="exercise.id" :value="exercise.id">
            {{ exercise.name }}
          </option>
        </optgroup>
      </select>
      <button type="button" @click="addExercise" :disabled="!exerciseToAdd">Add</button>
    </p>

    <p>
      <label for="notes">Notes</label><br />
      <textarea id="notes" v-model="notes"></textarea>
    </p>

    <button type="submit">Save Workout</button>
  </form>

  <p v-if="message">
    {{ message }}
    <RouterLink v-if="message === 'Workout saved!'" to="/history">View history</RouterLink>
  </p>
</template>

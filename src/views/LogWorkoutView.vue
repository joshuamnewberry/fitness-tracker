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

const trackBy = (entry: ExerciseEntryType) => exerciseStore.trackByFor(entry.exerciseId)

// empty inputs come through as '' so only keep real numbers (firestore can't save undefined)
const statFields = ['sets', 'reps', 'weight', 'seconds', 'minutes'] as const

function cleanEntry(entry: ExerciseEntryType) {
  const clean: ExerciseEntryType = {
    exerciseId: entry.exerciseId,
    name: entry.name,
    orderIndex: entry.orderIndex,
  }
  for (const field of statFields) {
    const value = entry[field]
    if (typeof value === 'number' && value > 0) clean[field] = value
  }
  return clean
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
    exercises: exercises.value.map(cleanEntry),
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
        <span class="stats">
          <template v-if="trackBy(exercise) === 'weight' || trackBy(exercise) === 'reps'">
            <label>Sets <input type="number" min="0" v-model.number="exercise.sets" /></label>
            <label>Reps <input type="number" min="0" v-model.number="exercise.reps" /></label>
          </template>
          <label v-if="trackBy(exercise) === 'weight'">
            Weight (lbs) <input type="number" min="0" step="any" v-model.number="exercise.weight" />
          </label>
          <label v-if="trackBy(exercise) === 'hold'">
            Time (sec) <input type="number" min="0" v-model.number="exercise.seconds" />
          </label>
          <label v-if="trackBy(exercise) === 'cardio'">
            Time (min) <input type="number" min="0" step="any" v-model.number="exercise.minutes" />
          </label>
        </span>
<button
  type="button"
  class="btn-secondary"

  :aria-label="`Remove ${exercise.name}`"
  @click="removeExercise(index)"
>
  Remove
</button>
      </li>
    </ol>

<div class="exercise-picker">
  <label for="exercise-to-add">Add an exercise</label>

  <div class="exercise-picker-controls">
    <select id="exercise-to-add" v-model="exerciseToAdd">
      <option value="">Pick an exercise...</option>

      <optgroup
        v-for="(list, category) in exerciseStore.byCategory"
        :key="category"
        :label="String(category)"
      >
        <option
          v-for="exercise in list"
          :key="exercise.id"
          :value="exercise.id"
        >
          {{ exercise.name }}
        </option>
      </optgroup>
    </select>

    <button
      type="button"
      :disabled="!exerciseToAdd"
      @click="addExercise"
    >
      Add
    </button>
  </div>
</div>


    <p>
      <label for="notes">Notes</label><br />
      <textarea id="notes" v-model="notes"></textarea>
    </p>

    <button type="submit">Save Workout</button>
  </form>

  <p
  v-if="message"
  role="status"
  aria-live="polite"
>
  {{ message }}

  <RouterLink v-if="message === 'Workout saved!'" to="/history">
    View history
  </RouterLink>
</p>

</template>

<style scoped>
.exercise-picker {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin: 1rem 0;
}

.exercise-picker-controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.exercise-picker-controls select {
  flex: 1;
  min-width: 0;
}

@media (max-width: 600px) {
  form > p input,
  form > p select,
  form > p textarea {
    width: 100%;
  }

  ol {
    padding-left: 1.5rem;
  }

  ol li {
    margin-bottom: 1.25rem;
  }

  .stats {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.5rem;
    margin: 0.75rem 0;
  }

  .stats label {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    margin: 0;
  }

  .stats input {
    width: 6rem;
  }

  .exercise-picker-controls {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>
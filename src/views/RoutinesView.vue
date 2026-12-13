<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useExerciseStore } from '@/stores/exerciseStore'
import { usePersonalRoutineStore } from '@/stores/personalRoutineStore'
import type { RoutineType } from '@/types/fitness'

const exerciseStore = useExerciseStore()
const personalRoutineStore = usePersonalRoutineStore()

const routineName = ref('')
const routineDescription = ref('')
const selectedExercises = ref<string[]>([])
const editingId = ref<string | null>(null)
const message = ref('')
const showForm = ref(false)

onMounted(async () => {
  await personalRoutineStore.load()
})

function startNewRoutine() {
  editingId.value = null
  routineName.value = ''
  routineDescription.value = ''
  selectedExercises.value = []
  showForm.value = true
  message.value = ''
}

function editRoutine(routine: RoutineType) {
  showForm.value = true
  editingId.value = routine.id
  routineName.value = routine.name
  routineDescription.value = routine.description
  selectedExercises.value = routine.exercises
    .sort((a, b) => a.orderIndex - b.orderIndex)
    .map((exercise) => exercise.exerciseId)

  message.value = 'Editing routine: ' + routine.name
}

function cancelEdit() {
  editingId.value = null
  routineName.value = ''
  routineDescription.value = ''
  selectedExercises.value = []
  showForm.value = false
}

async function saveRoutine() {
  if (!routineName.value.trim()) {
    message.value = 'Please enter a routine name.'
    return
  }

  if (selectedExercises.value.length === 0) {
    message.value = 'Please select at least one exercise.'
    return
  }

  const exercises = selectedExercises.value.map((id, index) => {
    const exercise = exerciseStore.exercises.find((e) => e.id === id)!

    return {
      exerciseId: id,
      name: exercise.name,
      orderIndex: index,
    }
  })

  const routine = {
    name: routineName.value,
    description: routineDescription.value,
    exercises,
  }

  try {
    if (editingId.value) {
      await personalRoutineStore.editRoutine({
        ...routine,
        id: editingId.value,
      })

      message.value = 'Routine updated successfully!'
    } else {
      await personalRoutineStore.addRoutine(routine)
      message.value = 'Routine created successfully!'
    }

    cancelEdit()
  } catch {
    message.value = 'Could not save routine.'
  }
}

async function deleteRoutine(id: string) {
  if (!confirm('Are you sure you want to delete this routine?')) {
    return
  }

  try {
    await personalRoutineStore.removeRoutine(id)
    message.value = 'Routine deleted successfully!'
  } catch {
    message.value = 'Could not delete routine.'
  }
}
</script>

<template>
  <h1>Routines</h1>

  <h2>Prebuilt Routines</h2>

  <section v-for="routine in exerciseStore.routines" :key="routine.id">
    <h3>{{ routine.name }}</h3>
    <p>{{ routine.description }}</p>
    <ul>
      <li v-for="exercise in routine.exercises" :key="exercise.exerciseId">
        {{ exercise.name }}
      </li>
    </ul>
  </section>

  <hr />

  <h2>My Routines</h2>

  <p v-if="personalRoutineStore.routines.length === 0">
    You haven't created any routines yet.
  </p>

  <section
    v-for="routine in personalRoutineStore.routines"
    :key="routine.id"
  >
    <h3>{{ routine.name }}</h3>
    <p>{{ routine.description }}</p>

    <ul>
      <li v-for="exercise in routine.exercises" :key="exercise.exerciseId">
        {{ exercise.name }}
      </li>
    </ul>

    <button @click="editRoutine(routine)">Edit</button>
    <button @click="deleteRoutine(routine.id)">Delete</button>
  </section>

  <hr />

  <button v-if="!showForm" @click="startNewRoutine">
  Create a Routine
</button>

<div v-if="showForm">
  <h2>{{ editingId ? 'Edit Routine' : 'Create a Routine' }}</h2>

  <form @submit.prevent="saveRoutine">
    <p>
      <label for="routineName">Routine Name</label><br />
      <input id="routineName" v-model="routineName" required />
    </p>

    <p>
      <label for="routineDescription">Description</label><br />
      <textarea
        id="routineDescription"
        v-model="routineDescription"
      ></textarea>
    </p>

    <h3>Choose Exercises</h3>

    <p v-if="!exerciseStore.loaded">Loading exercises...</p>

    <label
      v-for="exercise in exerciseStore.exercises"
      :key="exercise.id"
      style="display: block"
    >
      <input
        type="checkbox"
        :value="exercise.id"
        v-model="selectedExercises"
      />
      {{ exercise.name }} ({{ exercise.category }})
    </label>

    <p>
      <button type="submit">
        {{ editingId ? 'Save Changes' : 'Create Routine' }}
      </button>

      <button v-if="editingId" type="button" @click="cancelEdit">
        Cancel
      </button>
    </p>
  </form>
  <button type="button" @click="cancelEdit">
    Cancel
  </button>
</div>
  <p v-if="message">{{ message }}</p>
</template>

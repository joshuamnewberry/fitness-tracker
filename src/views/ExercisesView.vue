<script setup lang="ts">
import { ref } from 'vue'
import { useExerciseStore } from '@/stores/exerciseStore'
import { useUserStore } from '@/stores/userStore'
import type { ExerciseType } from '@/types/fitness'

const exerciseStore = useExerciseStore()
const userStore = useUserStore()
const message = ref('')

const showForm = ref(false)
const name = ref('')
const category = ref('')
const description = ref('')

async function seed() {
  message.value = 'Loading...'
  message.value = await exerciseStore.seed()
}

async function addExercise() {
  message.value = await exerciseStore.addCustomExercise(
    name.value,
    category.value,
    description.value,
  )
  if (message.value.startsWith('Added')) {
    name.value = ''
    category.value = ''
    description.value = ''
    showForm.value = false
  }
}

async function removeExercise(exercise: ExerciseType) {
  // routines and workouts keep their own copy of the name, so they still show it
  if (confirm('Delete ' + exercise.name + '?')) {
    await exerciseStore.removeCustomExercise(exercise.id)
    message.value = 'Deleted ' + exercise.name + '.'
  }
}
</script>

<template>
  <h1>Exercises</h1>

  <p v-if="!exerciseStore.loaded">Loading exercises...</p>
  <template v-else-if="exerciseStore.exercises.length === 0">
    <p>No exercises yet.</p>
    <button v-if="userStore.isAdmin" @click="seed">Load starter data</button>
  </template>

  <button v-if="!showForm" @click="showForm = true">Add your own exercise</button>

  <form v-else @submit.prevent="addExercise">
    <h2>Add your own exercise</h2>
    <p>
      <label for="exerciseName">Name</label><br />
      <input id="exerciseName" v-model="name" required />
    </p>
    <p>
      <label for="exerciseCategory">Category</label><br />
      <input
        id="exerciseCategory"
        v-model="category"
        list="categoryOptions"
        placeholder="Pick one or type a new one"
        required
      />
      <datalist id="categoryOptions">
        <option v-for="c in exerciseStore.categories" :key="c" :value="c"></option>
      </datalist>
    </p>
    <p>
      <label for="exerciseDescription">Description (optional)</label><br />
      <textarea id="exerciseDescription" v-model="description"></textarea>
    </p>
    <button type="submit">Add Exercise</button>
    <button type="button" @click="showForm = false">Cancel</button>
  </form>

  <p v-if="message">{{ message }}</p>

  <section v-for="(exercises, cat) in exerciseStore.byCategory" :key="cat">
    <h2>{{ cat }}</h2>
    <ul>
      <li v-for="exercise in exercises" :key="exercise.id">
        <strong>{{ exercise.name }}</strong>
        <span v-if="exercise.description"> - {{ exercise.description }}</span>
        <template v-if="exercise.custom">
          <em> (custom)</em>
          <button @click="removeExercise(exercise)">Delete</button>
        </template>
      </li>
    </ul>
  </section>
</template>

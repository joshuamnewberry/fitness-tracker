<script setup lang="ts">
import { ref } from 'vue'
import { useExerciseStore } from '@/stores/exerciseStore'
import { useUserStore } from '@/stores/userStore'

const exerciseStore = useExerciseStore()
const userStore = useUserStore()
const message = ref('')

async function seed() {
  message.value = 'Loading...'
  message.value = await exerciseStore.seed()
}
</script>

<template>
  <h1>Exercises</h1>

  <p v-if="!exerciseStore.loaded">Loading exercises...</p>
  <template v-else-if="exerciseStore.exercises.length === 0">
    <p>No exercises yet.</p>
    <button v-if="userStore.isAdmin" @click="seed">Load starter data</button>
  </template>

  <section v-for="(exercises, category) in exerciseStore.byCategory" :key="category">
    <h2>{{ category }}</h2>
    <ul>
      <li v-for="exercise in exercises" :key="exercise.id">
        <strong>{{ exercise.name }}</strong> - {{ exercise.description }}
      </li>
    </ul>
  </section>

  <p v-if="message">{{ message }}</p>
</template>

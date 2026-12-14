import { defineStore } from 'pinia'
import type { User } from 'firebase/auth'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  setDoc,
  type Unsubscribe,
} from 'firebase/firestore'
import db from '@/firebase'
import type { ExerciseType, RoutineType, TrackByType } from '@/types/fitness'
import exerciseData from '@/data/exercises.json'
import routineData from '@/data/routines.json'

let stopListening: Unsubscribe | null = null

export const useExerciseStore = defineStore('ExerciseStore', {
  state: () => ({
    uid: null as string | null,
    exercises: [] as ExerciseType[], // shared list
    customExercises: [] as ExerciseType[], // this user's own
    routines: [] as RoutineType[],
    loaded: false,
  }),

  getters: {
    allExercises: (state) => [...state.exercises, ...state.customExercises],

    // every category in use, shared and custom (suggestions for the custom exercise form)
    categories(): string[] {
      return [...new Set(this.allExercises.map((e) => e.category))]
    },

    // which stats to show for an exercise, falls back for old data without trackBy
    trackByFor(): (exerciseId: string) => TrackByType {
      return (exerciseId) => {
        const exercise = this.allExercises.find((e) => e.id === exerciseId)
        if (exercise?.trackBy) return exercise.trackBy
        return exercise?.category === 'Cardio' ? 'cardio' : 'weight'
      }
    },

    // { Chest: [...], Back: [...], ... }
    byCategory(): Record<string, ExerciseType[]> {
      const groups: Record<string, ExerciseType[]> = {}
      for (const e of this.allExercises) {
        const list = groups[e.category] ?? []
        list.push(e)
        groups[e.category] = list
      }
      return groups
    },
  },

  actions: {
    // called by onAuthStateChanged in main.ts
    setUser(user: User | null) {
      if (stopListening) {
        stopListening()
        stopListening = null
      }
      this.uid = user ? user.uid : null
      this.customExercises = []
      if (!user) return

      this.init()
      stopListening = onSnapshot(collection(db, 'users', user.uid, 'exercises'), (snapshot) => {
        this.customExercises = snapshot.docs.map(
          (d) => ({ ...d.data(), id: d.id, custom: true }) as ExerciseType,
        )
      })
    },

    // loads the shared exercises and prebuilt routines
    async init() {
      const exerciseDocs = await getDocs(collection(db, 'exercises'))
      this.exercises = exerciseDocs.docs.map((d) => ({ ...d.data(), id: d.id }) as ExerciseType)

      const routineDocs = await getDocs(collection(db, 'routines'))
      this.routines = routineDocs.docs.map((d) => ({ ...d.data(), id: d.id }) as RoutineType)

      this.loaded = true
    },

    async addCustomExercise(
      name: string,
      category: string,
      description: string,
      trackBy: TrackByType,
    ) {
      if (!this.uid) return 'No user logged in, please sign in first.'
      name = name.trim()
      category = category.trim()
      if (!name || !category) return 'Please enter a name and a category.'
      // reuse an existing category if it only differs by caps, so "legs" goes under Legs
      category = this.categories.find((c) => c.toLowerCase() === category.toLowerCase()) ?? category
      if (this.allExercises.some((e) => e.name.toLowerCase() === name.toLowerCase())) {
        return 'There is already an exercise called ' + name + '.'
      }
      try {
        await addDoc(collection(db, 'users', this.uid, 'exercises'), {
          name,
          category,
          description: description.trim(),
          trackBy,
        })
        return 'Added ' + name + '!'
      } catch {
        return 'Could not add exercise.'
      }
    },

    async removeCustomExercise(id: string) {
      if (!this.uid) return
      await deleteDoc(doc(db, 'users', this.uid, 'exercises', id))
    },

    // writes the starter json into firestore, admin only (see firestore.rules)
    async seed() {
      try {
        for (const { id, ...exercise } of exerciseData) {
          await setDoc(doc(db, 'exercises', id), exercise)
        }
        for (const { id, ...routine } of routineData) {
          await setDoc(doc(db, 'routines', id), routine)
        }
        await this.init()
        return 'Starter data loaded.'
      } catch {
        return 'Could not load starter data. Are you an admin?'
      }
    },
  },
})

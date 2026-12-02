import { defineStore } from 'pinia'
import { collection, doc, getDocs, setDoc } from 'firebase/firestore'
import db from '@/firebase'
import type { ExerciseType, RoutineType } from '@/types/fitness'
import exerciseData from '@/data/exercises.json'
import routineData from '@/data/routines.json'

export const useExerciseStore = defineStore('ExerciseStore', {
  state: () => ({
    exercises: [] as ExerciseType[],
    routines: [] as RoutineType[],
    loaded: false,
  }),

  getters: {
    // { Chest: [...], Back: [...], ... }
    byCategory(state) {
      const groups: Record<string, ExerciseType[]> = {}
      for (const e of state.exercises) {
        const list = groups[e.category] ?? []
        list.push(e)
        groups[e.category] = list
      }
      return groups
    },
  },

  actions: {
    // loads the shared exercises and prebuilt routines (called once logged in)
    async init() {
      const exerciseDocs = await getDocs(collection(db, 'exercises'))
      this.exercises = exerciseDocs.docs.map((d) => ({ ...d.data(), id: d.id }) as ExerciseType)

      const routineDocs = await getDocs(collection(db, 'routines'))
      this.routines = routineDocs.docs.map((d) => ({ ...d.data(), id: d.id }) as RoutineType)

      this.loaded = true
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

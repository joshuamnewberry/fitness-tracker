import { defineStore } from 'pinia'
import type { User } from 'firebase/auth'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  type Unsubscribe,
} from 'firebase/firestore'
import db from '@/firebase'
import type { WorkoutType } from '@/types/fitness'

// kept outside state since it's a function, not data
let stopListening: Unsubscribe | null = null

export const useWorkoutStore = defineStore('WorkoutStore', {
  state: () => ({
    uid: null as string | null,
    workouts: [] as WorkoutType[],
    loaded: false,
  }),

  actions: {
    // called by onAuthStateChanged in main.ts
    setUser(user: User | null) {
      if (stopListening) {
        stopListening()
        stopListening = null
      }
      this.uid = user ? user.uid : null
      this.workouts = []
      this.loaded = false
      if (!user) return

      const q = query(collection(db, 'users', user.uid, 'workouts'), orderBy('date', 'desc'))
      stopListening = onSnapshot(
        q,
        (snapshot) => {
          this.workouts = snapshot.docs.map((d) => ({ ...d.data(), id: d.id }) as WorkoutType)
          this.loaded = true
        },
        () => {
          this.loaded = true // stop showing "Loading" if the read fails
        },
      )
    },

    async addWorkout(workout: Omit<WorkoutType, 'id'>) {
      if (!this.uid) return 'No user logged in, please sign in first.'
      if (!workout.date || workout.duration <= 0 || workout.exercises.length === 0) {
        return 'Please enter a date, a duration, and at least one exercise.'
      }
      try {
        await addDoc(collection(db, 'users', this.uid, 'workouts'), workout)
        return 'Workout saved!'
      } catch {
        return 'Could not save workout.'
      }
    },

    async deleteWorkout(id: string) {
      if (!this.uid) return
      await deleteDoc(doc(db, 'users', this.uid, 'workouts', id))
    },
  },
})

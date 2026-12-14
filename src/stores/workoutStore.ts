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
import type { CountType, ExerciseSessionType, WeekStatsType, WorkoutType } from '@/types/fitness'
import { useExerciseStore } from './exerciseStore'
import { parseDate, toDateString, weekStart } from '@/utils/dates'

// kept outside state since it's a function, not data
let stopListening: Unsubscribe | null = null

export const useWorkoutStore = defineStore('WorkoutStore', {
  state: () => ({
    uid: null as string | null,
    workouts: [] as WorkoutType[],
    loaded: false,
  }),

  // stats for the progress page and dashboard
  getters: {
    totalWorkouts: (state) => state.workouts.length,

    totalMinutes: (state) => state.workouts.reduce((sum, w) => sum + w.duration, 0),

    averageDuration(): number {
      return this.totalWorkouts ? Math.round(this.totalMinutes / this.totalWorkouts) : 0
    },

    workoutsThisWeek: (state) => {
      const monday = weekStart(new Date())
      return state.workouts.filter((w) => w.date >= monday).length
    },

    workoutsThisMonth: (state) => {
      const month = toDateString(new Date()).slice(0, 7) // "YYYY-MM"
      return state.workouts.filter((w) => w.date.startsWith(month)).length
    },

    // weeks in a row with at least one workout. this week only counts once you've
    // worked out, so a streak isn't broken on monday morning
    weekStreak(): number {
      const weeks = new Set(this.workouts.map((w) => weekStart(parseDate(w.date))))
      const day = new Date()
      if (!weeks.has(weekStart(day))) day.setDate(day.getDate() - 7)
      let streak = 0
      while (weeks.has(weekStart(day))) {
        streak++
        day.setDate(day.getDate() - 7)
      }
      return streak
    },

    // the last n weeks, oldest first
    lastWeeks(): (n: number) => WeekStatsType[] {
      return (n) => {
        const weeks: WeekStatsType[] = []
        const day = new Date()
        day.setDate(day.getDate() - 7 * (n - 1))
        for (let i = 0; i < n; i++) {
          const start = weekStart(day)
          const inWeek = this.workouts.filter((w) => weekStart(parseDate(w.date)) === start)
          const minutes = inWeek.reduce((sum, w) => sum + w.duration, 0)
          weeks.push({
            start,
            count: inWeek.length,
            averageDuration: inWeek.length ? Math.round(minutes / inWeek.length) : 0,
          })
          day.setDate(day.getDate() + 7)
        }
        return weeks
      }
    },

    // every exercise you've logged, most done first
    exerciseCounts(): CountType[] {
      const counts: Record<string, CountType> = {}
      for (const w of this.workouts) {
        for (const e of w.exercises) {
          const count = counts[e.exerciseId] ?? { id: e.exerciseId, name: e.name, count: 0 }
          count.count++
          counts[e.exerciseId] = count
        }
      }
      return Object.values(counts).sort((a, b) => b.count - a.count)
    },

    // how many logged exercises hit each body part, most first
    categoryCounts(): CountType[] {
      const exerciseStore = useExerciseStore()
      const counts: Record<string, CountType> = {}
      for (const { id, count } of this.exerciseCounts) {
        const name = exerciseStore.allExercises.find((e) => e.id === id)?.category ?? 'Other'
        const category = counts[name] ?? { id: name, name, count: 0 }
        category.count += count
        counts[name] = category
      }
      return Object.values(counts).sort((a, b) => b.count - a.count)
    },

    // every time one exercise was logged, oldest first
    sessionsFor(): (exerciseId: string) => ExerciseSessionType[] {
      return (exerciseId) => {
        const sessions: ExerciseSessionType[] = []
        for (const w of this.workouts) {
          for (const e of w.exercises) {
            if (e.exerciseId === exerciseId) sessions.push({ ...e, date: w.date })
          }
        }
        return sessions.reverse() // workouts are newest first
      }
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

// what gets recorded when logging: weight = sets/reps/lbs, reps = sets/reps,
// hold = seconds, cardio = minutes
type TrackByType = 'weight' | 'reps' | 'hold' | 'cardio'

interface ExerciseType {
  id: string
  name: string
  category: string
  description: string
  trackBy?: TrackByType
  custom?: boolean // true for a user's own exercises, not saved to firestore
}

// one exercise inside a routine or workout (replaces the junction tables)
interface ExerciseEntryType {
  exerciseId: string
  name: string
  orderIndex: number
  // optional stats, only on workouts
  sets?: number
  reps?: number
  weight?: number // lbs
  seconds?: number
  minutes?: number
}

interface RoutineType {
  id: string
  name: string
  description: string
  exercises: ExerciseEntryType[]
}

interface WorkoutType {
  id: string
  date: string
  duration: number // minutes
  notes: string
  exercises: ExerciseEntryType[]
  routineId?: string // set if started from a routine
}

// one week on the progress charts
interface WeekStatsType {
  start: string // monday, YYYY-MM-DD
  count: number
  averageDuration: number
}

// how many times an exercise (or category) has been logged
interface CountType {
  id: string
  name: string
  count: number
}

// one logged entry of an exercise, with the date of its workout
type ExerciseSessionType = ExerciseEntryType & { date: string }

export type {
  TrackByType,
  ExerciseType,
  ExerciseEntryType,
  RoutineType,
  WorkoutType,
  WeekStatsType,
  CountType,
  ExerciseSessionType,
}

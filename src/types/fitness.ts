interface ExerciseType {
  id: string
  name: string
  category: string
  description: string
  custom?: boolean // true for a user's own exercises, not saved to firestore
}

// one exercise inside a routine or workout (replaces the junction tables)
interface ExerciseEntryType {
  exerciseId: string
  name: string
  orderIndex: number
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

export type { ExerciseType, ExerciseEntryType, RoutineType, WorkoutType }

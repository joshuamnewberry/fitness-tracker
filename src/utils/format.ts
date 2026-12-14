import type { ExerciseEntryType } from '@/types/fitness'

// "3 × 8 @ 135 lbs", "60 s", "25 min", or "" if nothing was recorded
export function formatStats(entry: ExerciseEntryType) {
  const parts: string[] = []
  if (entry.sets && entry.reps) parts.push(entry.sets + ' × ' + entry.reps)
  else if (entry.sets) parts.push(entry.sets + ' sets')
  else if (entry.reps) parts.push(entry.reps + ' reps')
  if (entry.weight) parts.push((parts.length ? '@ ' : '') + entry.weight + ' lbs')
  if (entry.seconds) parts.push(entry.seconds + ' s')
  if (entry.minutes) parts.push(entry.minutes + ' min')
  return parts.join(' ')
}

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useExerciseStore } from '@/stores/exerciseStore'
import { useWorkoutStore } from '@/stores/workoutStore'
import BarChart from '@/components/BarChart.vue'
import StatTile from '@/components/StatTile.vue'
import { formatStats } from '@/utils/format'
import { shortDate } from '@/utils/dates'
import type { ExerciseSessionType, TrackByType } from '@/types/fitness'

const exerciseStore = useExerciseStore()
const workoutStore = useWorkoutStore()

const weeks = computed(() => workoutStore.lastWeeks(12))
const weekLabels = computed(() => weeks.value.map((w) => shortDate(w.start)))

// total time as "5 h 20 min"
const totalTime = computed(() => {
  const hours = Math.floor(workoutStore.totalMinutes / 60)
  const minutes = workoutStore.totalMinutes % 60
  return hours ? hours + ' h ' + minutes + ' min' : minutes + ' min'
})

// exercise progress: which values can be charted for each kind of exercise
type MetricType = { key: string; label: string; unit: string }
const metricsFor: Record<TrackByType, MetricType[]> = {
  weight: [
    { key: 'weight', label: 'Weight', unit: 'lbs' },
    { key: 'reps', label: 'Reps', unit: 'reps' },
    { key: 'volume', label: 'Volume (sets × reps × weight)', unit: 'lbs' },
  ],
  reps: [
    { key: 'reps', label: 'Reps', unit: 'reps' },
    { key: 'totalReps', label: 'Total reps (sets × reps)', unit: 'reps' },
  ],
  hold: [{ key: 'seconds', label: 'Time', unit: 's' }],
  cardio: [{ key: 'minutes', label: 'Time', unit: 'min' }],
}

function metricValue(session: ExerciseSessionType, key: string) {
  const sets = session.sets ?? 1 // reps or weight without sets counts as one set
  if (key === 'volume') return sets * (session.reps ?? 0) * (session.weight ?? 0)
  if (key === 'totalReps') return sets * (session.reps ?? 0)
  if (key === 'weight' || key === 'reps' || key === 'seconds' || key === 'minutes') {
    return session[key] ?? 0
  }
  return 0
}

// default to the most logged exercise
const pickedExercise = ref('')
const exerciseId = computed(() => pickedExercise.value || workoutStore.exerciseCounts[0]?.id || '')

const metrics = computed(() => metricsFor[exerciseStore.trackByFor(exerciseId.value)])
const pickedMetric = ref('')
const metric = computed(
  () => metrics.value.find((m) => m.key === pickedMetric.value) ?? metrics.value[0],
)
watch(exerciseId, () => (pickedMetric.value = ''))

const sessions = computed(() => workoutStore.sessionsFor(exerciseId.value))
// only chart sessions where that value was recorded
const charted = computed(() =>
  sessions.value
    .map((s) => ({ date: s.date, value: metric.value ? metricValue(s, metric.value.key) : 0 }))
    .filter((s) => s.value > 0),
)
</script>

<template>
  <h1>Progress</h1>

  <p v-if="!workoutStore.loaded">Loading workouts...</p>
  <p v-else-if="workoutStore.totalWorkouts === 0">
    No workouts yet. <RouterLink to="/log">Log one</RouterLink> to start seeing your progress.
  </p>

  <template v-else>
    <div class="tiles">
      <StatTile label="Total workouts" :value="workoutStore.totalWorkouts" />
      <StatTile label="This week" :value="workoutStore.workoutsThisWeek" />
      <StatTile label="This month" :value="workoutStore.workoutsThisMonth" />
      <StatTile
        label="Week streak"
        :value="workoutStore.weekStreak + (workoutStore.weekStreak === 1 ? ' week' : ' weeks')"
      />
      <StatTile label="Average workout" :value="workoutStore.averageDuration + ' min'" />
      <StatTile label="Total time" :value="totalTime" />
    </div>

    <section class="card">
      <h2>Workouts per week</h2>
      <BarChart :labels="weekLabels" :values="weeks.map((w) => w.count)" unit="workouts" />
    </section>

    <section class="card">
      <h2>Average workout length per week</h2>
      <BarChart :labels="weekLabels" :values="weeks.map((w) => w.averageDuration)" unit="min" />
    </section>

    <section class="card">
      <h2>Most done exercises</h2>
      <ol>
        <li v-for="e in workoutStore.exerciseCounts.slice(0, 5)" :key="e.id">
          {{ e.name }} - {{ e.count }} {{ e.count === 1 ? 'time' : 'times' }}
        </li>
      </ol>
    </section>

    <section class="card">
      <h2>Body parts trained</h2>
      <BarChart
        :labels="workoutStore.categoryCounts.map((c) => c.name)"
        :values="workoutStore.categoryCounts.map((c) => c.count)"
        unit="exercises"
      />
    </section>

    <section class="card">
      <h2>Exercise progress</h2>
      <p>
        <select v-model="pickedExercise" aria-label="Exercise">
          <option value="" disabled>Pick an exercise...</option>
          <option v-for="e in workoutStore.exerciseCounts" :key="e.id" :value="e.id">
            {{ e.name }}
          </option>
        </select>
      </p>

      <p class="metrics">
        <button
          v-for="m in metrics"
          :key="m.key"
          type="button"
          :class="{ active: metric?.key === m.key }"
          @click="pickedMetric = m.key"
        >
          {{ m.label }}
        </button>
      </p>

      <BarChart
        v-if="charted.length && metric"
        :labels="charted.map((s) => shortDate(s.date))"
        :values="charted.map((s) => s.value)"
        :unit="metric.unit"
      />
      <p v-else class="muted">
        No {{ metric?.label.toLowerCase() }} recorded for this exercise yet. Fill in the stats when
        you log it to see it here.
      </p>

      <table v-if="sessions.length">
        <thead>
          <tr>
            <th>Date</th>
            <th>Recorded</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(s, i) in [...sessions].reverse()" :key="i">
            <td>{{ shortDate(s.date) }}</td>
            <td>{{ formatStats(s) || '-' }}</td>
          </tr>
        </tbody>
      </table>
    </section>
  </template>
</template>

<style scoped>
.tiles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: var(--space);
  margin-bottom: var(--space);
}

.card {
  background: #fff;
  border-radius: 8px;
  padding: var(--space);
  margin-bottom: var(--space);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.card h2 {
  margin-top: 0;
  font-size: 1.2rem;
}

.metrics {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.metrics .active {
  background: var(--color-accent);
  color: #fff;
}

.muted {
  color: #666;
}

table {
  margin-top: var(--space);
  border-collapse: collapse;
}

th,
td {
  text-align: left;
  padding: 0.25rem 1rem 0.25rem 0;
}
</style>

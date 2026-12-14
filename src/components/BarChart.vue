<script setup lang="ts">
import { computed } from 'vue'

// simple bar chart, each bar's height is its value / the biggest value
const props = defineProps<{
  labels: string[]
  values: number[]
  unit?: string
}>()

const max = computed(() => Math.max(...props.values, 1))
</script>

<template>
  <div class="chart">
    <div
      v-for="(value, i) in values"
      :key="i"
      class="column"
      :title="labels[i] + ': ' + value + (unit ? ' ' + unit : '')"
    >
      <span class="value">{{ value || '' }}</span>
      <div class="bar-area">
        <div class="bar" :style="{ height: (value / max) * 100 + '%' }"></div>
      </div>
      <span class="label">{{ labels[i] }}</span>
    </div>
  </div>
</template>

<style scoped>
.chart {
  display: flex;
  gap: 0.25rem;
  overflow-x: auto;
  padding-bottom: 0.25rem;
}

.column {
  flex: 1;
  min-width: 2.75rem;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.bar-area {
  height: 150px;
  width: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.bar {
  width: 70%;
  background: var(--color-accent);
  border-radius: 4px 4px 0 0;
}

.value,
.label {
  font-size: 0.75rem;
  white-space: nowrap;
}

.value {
  min-height: 1rem;
}
</style>

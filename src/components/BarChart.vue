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
  gap: 0.45rem;
  padding: 1rem 0 0.35rem;
  overflow-x: auto;
}

.column {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  min-width: 3rem;
}

.bar-area {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  width: 100%;
  height: 160px;
  padding: 0 0.2rem;
  border-bottom: 1px solid var(--color-border);
}

.bar {
  width: 72%;
  min-height: 2px;
  background: linear-gradient(
    180deg,
    #22c55e 0%,
    var(--color-primary) 100%
  );
  border-radius: 6px 6px 2px 2px;
  box-shadow: 0 2px 5px rgba(22, 101, 52, 0.2);
  transition:
    filter 150ms ease,
    transform 150ms ease;
}

.column:hover .bar {
  filter: brightness(1.08);
  transform: scaleX(1.04);
}

.value,
.label {
  font-size: 0.75rem;
  white-space: nowrap;
}

.value {
  min-height: 1.2rem;
  color: var(--color-heading);
  font-weight: 700;
}

.label {
  margin-top: 0.4rem;
  color: var(--color-muted);
}
</style>

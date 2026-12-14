<script setup lang="ts">
defineProps<{
  label: string
  value: string | number
}>()
</script>

<template>
  <div class="tile">
    <span class="value">{{ value }}</span>
    <span class="label">{{ label }}</span>
  </div>
</template>

<style scoped>
.tile {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 110px;
  padding: 1.1rem;
  overflow: hidden;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-small);
  transition:
    box-shadow 150ms ease,
    transform 150ms ease;
}

.tile::before {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  height: 4px;
  content: "";
  background: linear-gradient(
    90deg,
    var(--color-primary),
    #22c55e
  );
}

.tile:hover {
  box-shadow: var(--shadow-hover);
  transform: translateY(-2px);
}

.value {
  margin-top: 0.2rem;
  color: var(--color-heading);
  font-size: 1.75rem;
  font-weight: 800;
  line-height: 1.15;
}

.label {
  margin-top: auto;
  color: var(--color-muted);
  font-size: 0.88rem;
  font-weight: 600;
}
</style>

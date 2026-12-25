<script setup lang="ts">
import { computed } from 'vue'

import type { TaskPriority } from '../types/task'

defineOptions({
  name: 'TaskPriorityTag',
})

const props = defineProps<{
  priority: TaskPriority
}>()

const PRIORITY_TEXT: Record<TaskPriority, string> = {
  high: '高优',
  low: '常规',
  medium: '中优',
  urgent: '紧急',
}

const badgeText = computed(() => PRIORITY_TEXT[props.priority])
</script>

<template>
  <span class="priority-tag" :class="`priority-tag--${props.priority}`">
    <svg aria-hidden="true" class="priority-tag__dot" height="8" viewBox="0 0 8 8" width="8">
      <circle cx="4" cy="4" r="4" />
    </svg>
    <span>{{ badgeText }}</span>
  </span>
</template>

<style scoped>
.priority-tag {
  align-items: center;
  border-radius: 999px;
  display: inline-flex;
  font-size: 12px;
  gap: 6px;
  padding: 2px 10px;
}
</style>

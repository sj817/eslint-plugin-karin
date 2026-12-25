<script setup lang="ts">
import type { TaskPriority, TaskStage } from '../types/task'

defineOptions({
  name: 'TaskFilterBar',
})

const props = defineProps<{
  activeCount: number
  keyword: string
  onlyMine: boolean
  priority: 'all' | TaskPriority
  readonlyMode?: boolean
  stage: 'all' | TaskStage
}>()

const emit = defineEmits<{
  reset: []
  'update:keyword': [value: string]
  'update:onlyMine': [value: boolean]
  'update:priority': [value: 'all' | TaskPriority]
  'update:stage': [value: 'all' | TaskStage]
}>()

const handleKeywordInput = (event: Event): void => {
  const target = event.target as HTMLInputElement | null

  if (!target) return

  emit('update:keyword', target.value)
}

const handlePriorityChange = (event: Event): void => {
  const target = event.target as HTMLSelectElement | null

  if (!target) return

  emit('update:priority', target.value as 'all' | TaskPriority)
}

const handleStageChange = (event: Event): void => {
  const target = event.target as HTMLSelectElement | null

  if (!target) return

  emit('update:stage', target.value as 'all' | TaskStage)
}
</script>

<template>
  <div class="filter-bar">
    <input
      aria-label="搜索任务"
      class="filter-bar__input"
      :disabled="props.readonlyMode"
      placeholder="输入标题、负责人或标签"
      type="search"
      :value="props.keyword"
      @input="handleKeywordInput"
    />

    <select
      aria-label="按优先级筛选"
      :disabled="props.readonlyMode"
      :value="props.priority"
      @change="handlePriorityChange"
    >
      <option value="all">全部优先级</option>
      <option value="urgent">紧急</option>
      <option value="high">高优</option>
      <option value="medium">中优</option>
      <option value="low">常规</option>
    </select>

    <select
      aria-label="按阶段筛选"
      :disabled="props.readonlyMode"
      :value="props.stage"
      @change="handleStageChange"
    >
      <option value="all">全部阶段</option>
      <option value="backlog">待规划</option>
      <option value="in-progress">进行中</option>
      <option value="review">待评审</option>
      <option value="done">已完成</option>
    </select>

    <label class="filter-bar__switch">
      <input
        :checked="props.onlyMine"
        :disabled="props.readonlyMode"
        type="checkbox"
        @change="emit('update:onlyMine', !props.onlyMine)"
      />
      <span>仅看我负责 ({{ props.activeCount }})</span>
    </label>

    <button class="filter-bar__reset" type="button" @click="emit('reset')">重置</button>
  </div>
</template>

<style scoped>
.filter-bar {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
</style>

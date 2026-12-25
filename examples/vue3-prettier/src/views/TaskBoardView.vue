<script setup lang="ts">
import { toRef } from 'vue'

import TaskFilterBar from '../components/TaskFilterBar.vue'
import { useTaskFilter } from '../composables/useTaskFilter'
import TaskPriorityTag from '../components/TaskPriorityTag.vue'

import type { WorkTaskItem } from '../types/task'

defineOptions({
  name: 'TaskBoardView',
})

const props = defineProps<{
  currentUserId: string
  tasks: WorkTaskItem[]
  title: string
}>()

const emit = defineEmits<{
  openTask: [taskId: string]
}>()

defineSlots<{
  empty?: () => unknown
  headerExtra?: () => unknown
}>()

const tasksRef = toRef(props, 'tasks')
const { activeCount, filteredTasks, keyword, onlyMine, priority, resetFilters, stage } =
  useTaskFilter(tasksRef, props.currentUserId)

const handleCardClick = (taskId: string): void => {
  if (!taskId) return

  emit('openTask', taskId)
}
</script>

<template>
  <section class="task-board">
    <header class="task-board__header">
      <div>
        <h1>{{ props.title }}</h1>
        <p>当前未完成任务 {{ activeCount }} 项</p>
      </div>
      <slot name="headerExtra" />
    </header>

    <TaskFilterBar
      v-model:keyword="keyword"
      v-model:only-mine="onlyMine"
      v-model:priority="priority"
      v-model:stage="stage"
      :active-count="activeCount"
      @reset="resetFilters"
    />

    <ul v-if="filteredTasks.length > 0" class="task-board__grid">
      <li v-for="task in filteredTasks" :key="task.id" class="task-board__card">
        <div class="task-board__card-top">
          <TaskPriorityTag :priority="task.priority" />
          <span class="task-board__stage">{{ task.stage }}</span>
        </div>

        <h3 class="task-board__title">{{ task.title }}</h3>

        <footer class="task-board__footer">
          <span>{{ task.assigneeName }}</span>
          <button type="button" @click="handleCardClick(task.id)">查看详情</button>
        </footer>
      </li>
    </ul>

    <div v-else class="task-board__empty">
      <slot name="empty">
        <p>暂无符合筛选条件的任务</p>
      </slot>
    </div>
  </section>
</template>

<style scoped>
.task-board {
  display: grid;
  gap: 20px;
}
</style>

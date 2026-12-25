/**
 * 任务看板响应式筛选与统计 Composable
 * @description 演示清爽单行守卫、逻辑分段空行与无副作用纯 computed 派生数据
 */

import { computed, ref } from 'vue'

import type { ComputedRef, Ref } from 'vue'
import type { TaskPriority, TaskStage, WorkTaskItem } from '../types/task'

export interface UseTaskFilterReturn {
  readonly activeCount: ComputedRef<number>
  readonly filteredTasks: ComputedRef<WorkTaskItem[]>
  readonly keyword: Ref<string>
  readonly onlyMine: Ref<boolean>
  readonly priority: Ref<'all' | TaskPriority>
  readonly resetFilters: () => void
  readonly stage: Ref<'all' | TaskStage>
}

const isTaskMatched = (
  task: WorkTaskItem,
  currentUserId: string,
  keyword: string,
  priority: 'all' | TaskPriority,
  stage: 'all' | TaskStage,
  onlyMine: boolean,
): boolean => {
  if (onlyMine && task.assigneeId !== currentUserId) return false
  if (priority !== 'all' && task.priority !== priority) return false
  if (stage !== 'all' && task.stage !== stage) return false
  if (!keyword) return true

  const normalized = keyword.toLowerCase()

  return (
    task.title.toLowerCase().includes(normalized) ||
    task.assigneeName.toLowerCase().includes(normalized) ||
    task.tags.some(tag => tag.toLowerCase().includes(normalized))
  )
}

export const useTaskFilter = (
  tasks: Ref<WorkTaskItem[]>,
  currentUserId: string,
): UseTaskFilterReturn => {
  const keyword = ref('')
  const priority = ref<'all' | TaskPriority>('all')
  const stage = ref<'all' | TaskStage>('all')
  const onlyMine = ref(false)

  const filteredTasks = computed(() => {
    const trimmed = keyword.value.trim()

    return tasks.value.filter(task =>
      isTaskMatched(task, currentUserId, trimmed, priority.value, stage.value, onlyMine.value),
    )
  })

  const activeCount = computed(
    () => filteredTasks.value.filter(item => item.stage !== 'done').length,
  )

  const resetFilters = (): void => {
    keyword.value = ''
    priority.value = 'all'
    stage.value = 'all'
    onlyMine.value = false
  }

  return {
    activeCount,
    filteredTasks,
    keyword,
    onlyMine,
    priority,
    resetFilters,
    stage,
  }
}

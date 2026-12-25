/**
 * 任务看板领域类型定义
 * @description 演示 Vue 3 工程中的严格只读模型与自然排序联合类型
 */

export interface TaskFilterQuery {
  readonly keyword: string
  readonly onlyMine: boolean
  readonly priority: 'all' | TaskPriority
  readonly stage: 'all' | TaskStage
}

export type TaskPriority = 'high' | 'low' | 'medium' | 'urgent'

export type TaskStage = 'backlog' | 'done' | 'in-progress' | 'review'

export interface WorkTaskItem {
  readonly assigneeId: string
  readonly assigneeName: string
  readonly id: string
  readonly priority: TaskPriority
  readonly stage: TaskStage
  readonly tags: string[]
  readonly title: string
  readonly updatedAt: number
}

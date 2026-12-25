/**
 * Vue 3 任务筛选契约单元测试
 * @description 演示 Composable 测试与 Vitest 规则协同
 */

import { describe, expect, it } from 'vitest'

import type { WorkTaskItem } from '../src/types/task'

describe('WorkTaskItem 任务模型', () => {
  it('创建合法的看板任务项', () => {
    const task: WorkTaskItem = {
      assigneeId: 'u-1',
      assigneeName: '周舟',
      id: 't-101',
      priority: 'high',
      stage: 'in-progress',
      tags: ['eslint', 'yaml'],
      title: '补齐 YAML 与 TOML 校验',
      updatedAt: 1735000000000,
    }

    expect(task.priority).toBe('high')
  })
})

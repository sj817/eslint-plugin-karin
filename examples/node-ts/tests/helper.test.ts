/**
 * 服务端辅助模块单元测试样板
 * @description 演示 @vitest/eslint-plugin 测试文件治理规范（无 .only、标题唯一）
 */

import { describe, expect, it } from 'vitest'

import { isSafeSlug, summarizeResults } from '../src/validator'

describe('validator 工具集', () => {
  it('校验合法与非法的短横线标识', () => {
    expect(isSafeSlug('karin-worker-1')).toBe(true)
    expect(isSafeSlug('Invalid_Slug!')).toBe(false)
    expect(isSafeSlug('')).toBe(false)
  })

  it('正确统计有效任务数量与总超时预算', () => {
    const summary = summarizeResults([
      { normalized: 'task-a', timeoutMs: 3000 },
      { normalized: '', timeoutMs: 5000 },
    ])

    expect(summary).toEqual({ totalTimeoutMs: 8000, validCount: 1 })
  })
})

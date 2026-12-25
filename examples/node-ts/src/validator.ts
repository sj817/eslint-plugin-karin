/**
 * 参数校验与安全正则工具
 * @description 演示 JSDoc 参数契约、防 ReDoS 正则安全与清爽单行早退守卫
 */

import type { TaskResult } from './types'

const SAFE_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/**
 * 校验任务标识是否符合短横线安全格式
 * @param slug 待校验的短横线标识
 * @returns 是否通过格式校验
 */
export const isSafeSlug = (slug: string): boolean => {
  if (!slug) return false

  return SAFE_SLUG_PATTERN.test(slug)
}

/**
 * 汇总批量任务执行耗时与有效结果数量
 * @param results 任务结果列表
 * @returns 有效任务数与总超时预算
 */
export const summarizeResults = (
  results: readonly TaskResult[],
): { totalTimeoutMs: number, validCount: number } => {
  let validCount = 0
  let totalTimeoutMs = 0

  for (const item of results) {
    totalTimeoutMs += item.timeoutMs

    if (!item.normalized) continue

    validCount += 1
  }

  return { totalTimeoutMs, validCount }
}

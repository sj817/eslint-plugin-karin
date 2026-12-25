/**
 * 智能三段式金字塔导入与具名导出原型示例
 * @description 演示 [外部依赖] -> [项目代码] -> [纯类型] 三段式正金字塔排列与类成员排布
 */

import path from 'node:path'
import { parse } from 'yaml'
import { readFile } from 'node:fs/promises'

import { normalizeInput } from './helper'
import { createLogger } from '@app/core/logger'

import type { AppConfig, TaskResult } from './types'

/**
 * 任务调度器示例
 */
export class TaskRunner {
  public readonly name: string
  readonly #timeoutMs: number

  constructor (name: string, timeoutMs = 30000) {
    this.name = name
    this.#timeoutMs = timeoutMs
  }

  public async run (configPath: string): Promise<TaskResult> {
    const fullPath = path.resolve(configPath)
    const raw = await readFile(fullPath, 'utf8')
    const parsed = parse(raw) as AppConfig
    const logger = createLogger(this.name)

    void logger.flushAsync()

    return {
      normalized: normalizeInput(parsed.entry),
      timeoutMs: this.#timeoutMs,
    }
  }
}

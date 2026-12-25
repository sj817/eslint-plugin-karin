/**
 * 领域错误基类与编码错误定义
 * @description 演示类成员可见性排序、readonly 私有字段、方法前后空行与原生 Error cause 链保留
 */

export class TaskExecutionError extends Error {
  public readonly code: string
  readonly #createdAt: number

  constructor (code: string, message: string, options?: { cause?: unknown }) {
    super(message, options)
    this.name = 'TaskExecutionError'
    this.code = code
    this.#createdAt = Date.now()
  }

  public toSummary (): string {
    return `[${this.code}@${this.#createdAt}] ${this.message}`
  }
}

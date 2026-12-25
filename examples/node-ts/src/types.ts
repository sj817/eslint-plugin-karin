/**
 * 服务端任务调度类型定义
 * @description 演示接口属性自然排序与严格类型定义
 */

export interface AppConfig {
  readonly entry: string
  readonly retries?: number
}

export interface TaskResult {
  readonly normalized: string
  readonly timeoutMs: number
}

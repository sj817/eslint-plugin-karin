/**
 * Node.js 样板演示模块类型声明
 * @description 为演示用的外部包与内部路径别名提供零依赖类型补全
 */

declare module 'yaml' {
  export const parse: (input: string) => unknown
}

declare module '@app/core/logger' {
  export interface Logger {
    readonly flushAsync: () => Promise<void>
    readonly info: (message: string, meta?: Record<string, unknown>) => void
  }

  export const createLogger: (scope: string) => Logger
}

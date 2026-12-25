/**
 * Vitest 测试运行配置
 * @description 运行 tests 目录下的配置工厂结构断言与 ESLint 自动修复端到端测试
 */

import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    testTimeout: 30000,
  },
})

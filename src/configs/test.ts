/**
 * 测试文件专项治理规则构建器
 * @description 基于 @vitest/eslint-plugin 拦截 .only 与重复测试标题，并自动放宽测试文件的行数与圈复杂度限制
 */

import vitest from '@vitest/eslint-plugin'

import { TEST_FILES } from '../constants'

import type { Linter } from 'eslint'
import type { KarinEslintOptions, TestOptions } from '../types'

/**
 * 构建测试文件专项配置块
 * @param options 全局配置选项
 * @returns ESLint 扁平配置数组
 */
export const createTestConfig = (options: KarinEslintOptions = {}): Linter.Config[] => {
  if (options.test === false) return []

  const prefix = options.prefix ?? 'karin'
  const testOpts: TestOptions = typeof options.test === 'object' ? options.test : {}
  const files = testOpts.files ?? TEST_FILES

  return [
    {
      files,
      name: `${prefix}/test`,
      plugins: {
        vitest: vitest as unknown as NonNullable<Linter.Config['plugins']>[string],
      },
      rules: {
        complexity: 'off',
        'max-lines': 'off',
        'vitest/no-disabled-tests': 'warn',
        'vitest/no-focused-tests': 'error',
        'vitest/no-identical-title': 'error',
        'vitest/no-import-node-test': 'error',
        ...testOpts.overrides,
      },
    },
  ]
}

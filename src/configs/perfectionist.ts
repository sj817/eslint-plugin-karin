/**
 * 代码结构排序与智能导入重导出金字塔规则构建器
 * @description 保留 perfectionist 类与类型结构自然排序，并启用插件内置的 smart-imports 与 smart-exports 智能金字塔规则
 */

import { configs as perfectionistConfigs } from 'eslint-plugin-perfectionist'

import { karinRulesPlugin } from '../rules/plugin'
import { DEFAULT_INTERNAL_PATTERN, JS_TS_FILES, VUE_FILES } from '../constants'

import type { Linter } from 'eslint'
import type { KarinEslintOptions } from '../types'

/**
 * 构建 perfectionist 结构排序与智能导入重导出金字塔配置块
 * @param options 全局配置选项
 * @returns ESLint 扁平配置数组
 */
export const createPerfectionistConfig = (options: KarinEslintOptions = {}): Linter.Config[] => {
  const prefix = options.prefix ?? 'karin'
  const internalPattern = options.internalPattern ?? DEFAULT_INTERNAL_PATTERN
  const files = options.vue ? [...JS_TS_FILES, ...VUE_FILES] : JS_TS_FILES
  const recommendedNatural = perfectionistConfigs['recommended-natural'] as Linter.Config

  return [
    {
      ...recommendedNatural,
      files,
      name: `${prefix}/perfectionist`,
      rules: {
        ...recommendedNatural.rules,
        'perfectionist/sort-exports': 'off',
        'perfectionist/sort-imports': 'off',
        'perfectionist/sort-named-exports': 'off',
        'perfectionist/sort-named-imports': 'off',
        'perfectionist/sort-objects': options.sortObjects ? 'error' : 'off',
      },
    },
    {
      files,
      name: `${prefix}/smart-order`,
      plugins: {
        '@qwqo/karin': karinRulesPlugin,
      },
      rules: {
        '@qwqo/karin/smart-exports': ['error', { internalPattern }],
        '@qwqo/karin/smart-imports': ['error', { internalPattern }],
      },
    },
  ]
}

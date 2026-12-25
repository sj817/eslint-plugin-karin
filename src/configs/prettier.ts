/**
 * Prettier 内置格式化与冲突消解规则构建器
 * @description 自动加载 eslint-config-prettier 关闭冲突的 @stylistic 与 vue 格式规则，并应用统一 Prettier 规范
 */

import pluginPrettier from 'eslint-plugin-prettier'
import eslintConfigPrettier from 'eslint-config-prettier'

import { JS_TS_FILES, VUE_FILES } from '../constants'
import { DEFAULT_PRETTIER_OPTIONS } from '../prettier'

import type { Linter } from 'eslint'
import type { KarinEslintOptions, PrettierOptions } from '../types'

/**
 * 构建 Prettier 冲突屏蔽与格式化规则块
 * @param options 全局配置选项
 * @returns ESLint 扁平配置数组
 */
export const createPrettierConfig = (options: KarinEslintOptions = {}): Linter.Config[] => {
  if (!options.prettier) return []

  const prefix = options.prefix ?? 'karin'
  const prettierOpts: PrettierOptions = typeof options.prettier === 'object' ? options.prettier : {}
  const defaultFiles = options.vue ? [...JS_TS_FILES, ...VUE_FILES] : JS_TS_FILES
  const files = prettierOpts.files ?? defaultFiles
  const ruleOptions = {
    ...DEFAULT_PRETTIER_OPTIONS,
    ...prettierOpts.options,
  }
  const usePrettierrc = prettierOpts.usePrettierrc ?? false

  return [
    {
      ...(eslintConfigPrettier as Linter.Config),
      files,
      name: `${prefix}/prettier-compat`,
    },
    {
      files,
      name: `${prefix}/prettier`,
      plugins: {
        prettier: pluginPrettier,
      },
      rules: {
        'prettier/prettier': ['error', ruleOptions, { usePrettierrc }],
      },
    },
  ]
}

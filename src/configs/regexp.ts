/**
 * 正则表达式安全与防 ReDoS 规则构建器
 * @description 基于 eslint-plugin-regexp 静态拦截灾难性回溯、冗余转义与无效字符集
 */

import { configs as regexpConfigs } from 'eslint-plugin-regexp'

import { JS_TS_FILES, VUE_FILES } from '../constants'

import type { Linter } from 'eslint'
import type { KarinEslintOptions, RegexpOptions } from '../types'

/**
 * 构建正则表达式安全校验配置块
 * @param options 全局配置选项
 * @returns ESLint 扁平配置数组
 */
export const createRegexpConfig = (options: KarinEslintOptions = {}): Linter.Config[] => {
  if (options.regexp === false) return []

  const prefix = options.prefix ?? 'karin'
  const regexpOpts: RegexpOptions = typeof options.regexp === 'object' ? options.regexp : {}
  const defaultFiles = options.vue ? [...JS_TS_FILES, ...VUE_FILES] : JS_TS_FILES
  const files = regexpOpts.files ?? defaultFiles
  const recommended = regexpConfigs['flat/recommended'] as Linter.Config

  return [
    {
      ...recommended,
      files,
      name: `${prefix}/regexp`,
      rules: {
        ...recommended.rules,
        ...regexpOpts.overrides,
      },
    },
  ]
}

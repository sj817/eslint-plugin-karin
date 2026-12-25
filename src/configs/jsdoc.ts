/**
 * JSDoc 注释契约规则构建器
 * @description 基于 eslint-plugin-jsdoc 按需校验参数名对齐、标签拼写与注释块格式
 */

import jsdocPlugin from 'eslint-plugin-jsdoc'

import { JS_TS_FILES, VUE_FILES } from '../constants'

import type { Linter } from 'eslint'
import type { JsdocOptions, KarinEslintOptions } from '../types'

/**
 * 构建 JSDoc 注释契约校验配置块
 * @param options 全局配置选项
 * @returns ESLint 扁平配置数组
 */
export const createJsdocConfig = (options: KarinEslintOptions = {}): Linter.Config[] => {
  if (!options.jsdoc) return []

  const prefix = options.prefix ?? 'karin'
  const jsdocOpts: JsdocOptions = typeof options.jsdoc === 'object' ? options.jsdoc : {}
  const defaultFiles = options.vue ? [...JS_TS_FILES, ...VUE_FILES] : JS_TS_FILES
  const files = jsdocOpts.files ?? defaultFiles

  return [
    {
      files,
      name: `${prefix}/jsdoc`,
      plugins: { jsdoc: jsdocPlugin },
      rules: {
        'jsdoc/check-access': 'warn',
        'jsdoc/check-alignment': 'warn',
        'jsdoc/check-param-names': 'error',
        'jsdoc/check-property-names': 'error',
        'jsdoc/check-tag-names': 'warn',
        'jsdoc/empty-tags': 'warn',
        'jsdoc/no-multi-asterisks': 'warn',
        'jsdoc/require-param-name': 'error',
        'jsdoc/require-returns-check': 'warn',
        ...jsdocOpts.overrides,
      },
    },
  ]
}

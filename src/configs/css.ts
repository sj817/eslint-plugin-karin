/**
 * CSS 样式文件规则构建器
 * @description 基于官方 @eslint/css 按需校验 CSS 语法、重复属性与无效声明
 */

import css from '@eslint/css'

import { CSS_FILES } from '../constants'

import type { Linter } from 'eslint'
import type { CssOptions, KarinEslintOptions } from '../types'

/**
 * 构建 CSS 样式文件校验配置块
 * @param options 全局配置选项
 * @returns ESLint 扁平配置数组
 */
export const createCssConfig = (options: KarinEslintOptions = {}): Linter.Config[] => {
  if (!options.css) return []

  const prefix = options.prefix ?? 'karin'
  const cssOpts: CssOptions = typeof options.css === 'object' ? options.css : {}
  const files = cssOpts.files ?? CSS_FILES

  return [
    {
      files,
      language: 'css/css',
      languageOptions: {
        tolerant: cssOpts.tolerant ?? true,
      },
      name: `${prefix}/css`,
      plugins: { css },
      rules: {
        ...css.configs.recommended.rules,
        ...cssOpts.overrides,
      },
    },
  ]
}

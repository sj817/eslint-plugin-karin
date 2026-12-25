/**
 * 浏览器运行时环境规则构建器
 * @description 为全量前端项目或全栈 Monorepo 中的指定前端包目录注入浏览器全局变量
 */

import globals from 'globals'

import { JS_TS_FILES } from '../constants'

import type { Linter } from 'eslint'
import type { KarinEslintOptions } from '../types'

/**
 * 构建浏览器环境全局变量配置块
 * @param options 全局配置选项
 * @returns ESLint 扁平配置数组
 */
export const createBrowserConfig = (options: KarinEslintOptions = {}): Linter.Config[] => {
  if (!options.browser) return []

  const prefix = options.prefix ?? 'karin'
  const files = Array.isArray(options.browser) ? options.browser : JS_TS_FILES

  return [
    {
      files,
      languageOptions: {
        globals: globals.browser,
      },
      name: `${prefix}/browser`,
    },
  ]
}

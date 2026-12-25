/**
 * 严格具名导出规则构建器
 * @description 禁止默认导出与 export * 通配重导出，确保库与多包工程的导出边界清晰可追踪
 */

import { CONFIG_FILE_IGNORES, JS_TS_FILES } from '../constants'

import type { Linter } from 'eslint'
import type { KarinEslintOptions, StrictExportsOptions } from '../types'

/**
 * 构建严格具名导出配置块
 * @param options 全局配置选项
 * @returns ESLint 扁平配置数组
 */
export const createStrictExportsConfig = (options: KarinEslintOptions = {}): Linter.Config[] => {
  if (!options.strictExports) return []

  const prefix = options.prefix ?? 'karin'
  const strictOpts: StrictExportsOptions = typeof options.strictExports === 'object'
    ? options.strictExports
    : {}

  const files = strictOpts.files ?? JS_TS_FILES
  const ignores = strictOpts.ignores ?? CONFIG_FILE_IGNORES
  const restrictedSyntax = [
    {
      message: '禁止 export *，请逐个具名导出',
      selector: 'ExportAllDeclaration',
    },
    ...(strictOpts.extraRestrictedSyntax ?? []),
  ]

  return [
    {
      files,
      ignores,
      name: `${prefix}/strict-exports`,
      rules: {
        'import-x/no-default-export': 'error',
        'no-restricted-syntax': ['error', ...restrictedSyntax],
      },
    },
  ]
}

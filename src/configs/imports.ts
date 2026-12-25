/**
 * 模块导入校验与路径解析规则构建器
 * @description 集成 eslint-plugin-import-x 与 TypeScript 路径别名解析器，同源合并交由 smart-imports 统一处理
 */

import { flatConfigs as importConfigs } from 'eslint-plugin-import-x'
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript'

import { JS_TS_FILES, TS_FILES } from '../constants'

import type { Linter } from 'eslint'
import type { KarinEslintOptions } from '../types'

/**
 * 构建导入校验与解析器配置块
 * @param options 全局配置选项
 * @returns ESLint 扁平配置数组
 */
export const createImportsConfig = (options: KarinEslintOptions = {}): Linter.Config[] => {
  const prefix = options.prefix ?? 'karin'
  const recommended = importConfigs.recommended as Linter.Config
  const configs: Linter.Config[] = [
    {
      ...recommended,
      files: JS_TS_FILES,
      name: `${prefix}/imports-recommended`,
      rules: {
        ...recommended.rules,
        'import-x/no-duplicates': 'off',
      },
    },
  ]

  if (options.typescript === false) return configs

  const tsOpts = typeof options.typescript === 'object' ? options.typescript : {}

  configs.push(
    {
      ...(importConfigs.typescript as Linter.Config),
      files: TS_FILES,
      name: `${prefix}/imports-typescript`,
    },
    {
      files: TS_FILES,
      name: `${prefix}/import-resolver`,
      settings: {
        'import-x/resolver-next': [
          createTypeScriptImportResolver({
            alwaysTryTypes: true,
            noWarnOnMultipleProjects: true,
            ...(tsOpts.projects ? { project: tsOpts.projects } : {}),
          }),
        ],
      },
    },
  )

  return configs
}

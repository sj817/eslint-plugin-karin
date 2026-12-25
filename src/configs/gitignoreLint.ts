/**
 * .gitignore 文件智能分组校验构建器
 * @description 默认关闭，按需开启后对 .gitignore 文件执行语义分组、去重与 ! 反选顺序保护
 */

import { GITIGNORE_FILES } from '../constants'
import { gitignoreLintPlugin } from '../rules/smartGitignore'

import type { Linter } from 'eslint'
import type { GitignoreLintOptions, KarinEslintOptions } from '../types'

/**
 * 构建 .gitignore 智能分组校验配置块
 * @param options 全局配置选项
 * @returns ESLint 扁平配置数组
 */
export const createGitignoreLintConfig = (options: KarinEslintOptions = {}): Linter.Config[] => {
  if (!options.gitignoreLint) return []

  const prefix = options.prefix ?? 'karin'
  const lintOpts: GitignoreLintOptions = typeof options.gitignoreLint === 'object'
    ? options.gitignoreLint
    : {}
  const files = lintOpts.files ?? GITIGNORE_FILES

  return [
    {
      files,
      language: 'karin-gitignore/gitignore',
      name: `${prefix}/gitignore-lint`,
      plugins: {
        'karin-gitignore': gitignoreLintPlugin,
      },
      rules: {
        'karin-gitignore/smart-gitignore': [
          'error',
          { headers: lintOpts.headers !== false },
        ],
        ...lintOpts.overrides,
      },
    },
  ]
}

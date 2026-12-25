/**
 * 忽略路径规则构建器
 * @description 自动继承项目 .gitignore，并合并默认忽略项、用户追加忽略与动态 unignore 反选覆盖
 */

import gitignore from 'eslint-config-flat-gitignore'

import { DEFAULT_IGNORES, ROOT_CONFIG_IGNORES } from '../constants'

import type { Linter } from 'eslint'
import type { GitignoreOptions, KarinEslintOptions } from '../types'

/**
 * 将路径条目规范为 ESLint 反选忽略模式（以 ! 开头）
 * @param pattern 原始路径模式
 * @returns 带 ! 前缀的反选模式
 */
const toUnignorePattern = (pattern: string): string =>
  pattern.startsWith('!') ? pattern : `!${pattern}`

/**
 * 解析 .gitignore 规则条目与动态反选列表
 * @param prefix 配置名称前缀
 * @param option 用户传入的 gitignore 选项
 * @returns 忽略列表与反选列表
 */
const resolveGitignoreEntries = (
  prefix: string,
  option: KarinEslintOptions['gitignore'],
): { gitIgnores: string[], unignorePatterns: string[] } => {
  if (option === false) return { gitIgnores: [], unignorePatterns: [] }

  const gitOpts: GitignoreOptions = typeof option === 'object' ? option : {}
  const gitConfig = gitignore({
    files: gitOpts.files,
    name: `${prefix}/gitignore`,
    strict: gitOpts.strict ?? false,
  })

  return {
    gitIgnores: gitConfig.ignores ?? [],
    unignorePatterns: (gitOpts.unignore ?? []).map(toUnignorePattern),
  }
}

/**
 * 构建全局 ignores 与 .gitignore 动态覆盖配置块
 * @param options 全局配置选项
 * @returns ESLint 扁平配置数组
 */
export const createIgnoresConfig = (options: KarinEslintOptions = {}): Linter.Config[] => {
  const prefix = options.prefix ?? 'karin'
  const { gitIgnores, unignorePatterns } = resolveGitignoreEntries(prefix, options.gitignore)
  const ignores: string[] = [
    ...DEFAULT_IGNORES,
    ...gitIgnores,
    ...(options.ignoreRootConfigs ? ROOT_CONFIG_IGNORES : []),
    ...(options.ignores ?? []),
    ...unignorePatterns,
  ]

  return [
    {
      ignores,
      name: `${prefix}/ignores`,
    },
  ]
}

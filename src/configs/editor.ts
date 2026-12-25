/**
 * 编辑器实时运行环境适配构建器
 * @description 在 VS Code / JetBrains / Neovim 实时编辑态下柔化容易打断编写流或误删半成品代码的规则，终端与 CI 保持严格校验
 */

import process from 'node:process'

import { JS_TS_FILES, VUE_FILES } from '../constants'

import type { Linter } from 'eslint'
import type { KarinEslintOptions } from '../types'

/**
 * 自动探测当前是否运行在编辑器实时 Lint 环境中（CI 与 Git Hook 场景始终返回 false）
 * @returns 是否处于编辑器实时环境
 */
export const isInEditorEnv = (): boolean => {
  if (process.env.CI) return false
  if (process.env.GIT_PARAMS || process.env.VSCODE_GIT_COMMAND) return false

  return Boolean(
    process.env.VSCODE_PID ||
    process.env.VSCODE_CWD ||
    process.env.JETBRAINS_IDE ||
    process.env.VIM ||
    process.env.NVIM,
  )
}

/**
 * 构建编辑器实时运行态友好规则覆盖块
 * @param options 全局配置选项
 * @returns ESLint 扁平配置数组
 */
export const createEditorConfig = (options: KarinEslintOptions = {}): Linter.Config[] => {
  const inEditor = options.isInEditor ?? isInEditorEnv()

  if (!inEditor) return []

  const prefix = options.prefix ?? 'karin'
  const files = options.vue ? [...JS_TS_FILES, ...VUE_FILES] : JS_TS_FILES

  return [
    {
      files,
      name: `${prefix}/in-editor`,
      rules: {
        'prefer-const': 'off',
        'vitest/no-disabled-tests': 'off',
        'vitest/no-focused-tests': 'off',
      },
    },
  ]
}

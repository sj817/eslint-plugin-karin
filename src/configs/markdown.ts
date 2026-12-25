/**
 * Markdown 文档规则配置构建器
 * @description 基于官方 @eslint/markdown 校验 GFM 文档结构与链接，并支持按需检查围栏代码块
 */

import markdown from '@eslint/markdown'

import { MARKDOWN_FILES } from '../constants'

import type { Linter } from 'eslint'
import type { KarinEslintOptions, MarkdownOptions } from '../types'

/**
 * 构建 Markdown 文档校验配置块
 * @param options 全局配置选项
 * @returns ESLint 扁平配置数组
 */
export const createMarkdownConfig = (options: KarinEslintOptions = {}): Linter.Config[] => {
  if (options.markdown === false) return []

  const prefix = options.prefix ?? 'karin'
  const mdOpts: MarkdownOptions = typeof options.markdown === 'object' ? options.markdown : {}
  const files = mdOpts.files ?? MARKDOWN_FILES
  const language = mdOpts.language === 'commonmark' ? 'markdown/commonmark' : 'markdown/gfm'
  const recommendedRules = markdown.configs.recommended[0]?.rules ?? {}

  const configs: Linter.Config[] = [
    {
      files,
      language,
      name: `${prefix}/markdown`,
      plugins: { markdown },
      rules: {
        ...recommendedRules,
        'markdown/no-missing-label-refs': 'off',
        ...mdOpts.overrides,
      },
    },
  ]

  if (mdOpts.codeBlocks) {
    configs.push(
      {
        files,
        name: `${prefix}/markdown-processor`,
        plugins: { markdown },
        processor: 'markdown/markdown',
      },
      {
        files: files.map(pattern => `${pattern}/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}`),
        name: `${prefix}/markdown-code-blocks`,
        rules: {
          '@qwqo/karin/smart-exports': 'off',
          '@qwqo/karin/smart-imports': 'off',
          'import-x/no-unresolved': 'off',
          'no-undef': 'off',
          'no-unused-vars': 'off',
        },
      },
    )
  }

  return configs
}

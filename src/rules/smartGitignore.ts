/**
 * .gitignore 原生 ESLint 语言与智能分组规则
 * @description 零依赖实现 ESLint Custom Language 与 @qwqo/karin/smart-gitignore 规则，自动按语义分组、去重并保护 ! 反选顺序
 */

import { detectLineEnding } from './shared'

import type { ESLint, Rule, SourceCode } from 'eslint'

interface GitignoreAstNode {
  loc: {
    end: { column: number, line: number }
    start: { column: number, line: number }
  }
  range: [number, number]
  text: string
  type: 'GitignoreDocument'
}

type GitignoreLanguage = NonNullable<ESLint.Plugin['languages']>[string]

interface GroupDefinition {
  readonly header: string
  readonly key: GroupKey
  readonly matchers: readonly RegExp[]
}

type GroupKey = 'build' | 'deps' | 'editor' | 'env' | 'logs' | 'other'

const GROUP_DEFINITIONS: readonly GroupDefinition[] = [
  {
    header: '# Dependencies',
    key: 'deps',
    matchers: [
      /^!?\/?node_modules(?:\/|$)/i,
      /^!?\.pnp/i,
      /^!?jspm_packages(?:\/|$)/i,
      /^!?bower_components(?:\/|$)/i,
      /^!?\.yarn(?:\/|$)/i,
    ],
  },
  {
    header: '# Build & Output',
    key: 'build',
    matchers: [
      /^!?\/?(?:dist|build|out|target|lib|coverage)(?:\/|$)/i,
      /^!?\.?(?:next|nuxt|output|turbo|svelte-kit|vercel|parcel-cache)(?:\/|$)/i,
      /^!?\*\*\/(?:dist|build|out|coverage)(?:\/|$)/i,
      /^!?\.vitepress\/(?:dist|cache)(?:\/|$)/i,
      /^!?docs\/\.vitepress\/(?:dist|cache)(?:\/|$)/i,
      /^!?\.tsbuildinfo$/i,
      /\.tsbuildinfo$/i,
      /\.min\.js$/i,
    ],
  },
  {
    header: '# Environment & Secrets',
    key: 'env',
    matchers: [
      /^!?\.env(?:\.|$)/i,
      /\.pem$/i,
      /\.key$/i,
      /^\.?secrets?(?:\/|\.|$)/i,
    ],
  },
  {
    header: '# Logs & Temp',
    key: 'logs',
    matchers: [
      /^!?\/?(?:logs?|tmp|temp)(?:\/|$)/i,
      /\.log(?:\*|$)/i,
      /^!?npm-debug\.log/i,
      /^!?yarn-(?:debug|error)\.log/i,
      /^!?pnpm-debug\.log/i,
      /^!?\.cache(?:\/|$)/i,
      /^!?\.eslintcache$/i,
      /^!?\.stylelintcache$/i,
    ],
  },
  {
    header: '# Editor & OS',
    key: 'editor',
    matchers: [
      /^!?\.vscode(?:\/|$)/i,
      /^!?\.idea(?:\/|$)/i,
      /^!?\.DS_Store$/i,
      /^!?Thumbs\.db$/i,
      /^!?desktop\.ini$/i,
      /\.sw[op]$/i,
      /\.suo$/i,
      /\.ntvs\*$/i,
      /\.njsproj$/i,
      /\.sln$/i,
    ],
  },
]

const NATURAL_COLLATOR = new Intl.Collator('en', { numeric: true, sensitivity: 'base' })

/**
 * 判定单条忽略规则所属的语义分组
 * @param pattern 去除了首尾空白的规则文本
 * @returns 分组标识
 */
const classifyPattern = (pattern: string): GroupKey => {
  const normalized = pattern.replace(/^!+/, '').replace(/^\//, '')

  for (const group of GROUP_DEFINITIONS) {
    if (group.matchers.some(re => re.test(pattern) || re.test(normalized))) {
      return group.key
    }
  }

  return 'other'
}

/**
 * 在单个分组内去重并按正向规则居前、反选规则（!）置后自然排序
 * @param patterns 原始规则列表
 * @returns 整理后的规则列表
 */
const sortGroupPatterns = (patterns: string[]): string[] => {
  const unique = Array.from(new Set(patterns))
  const positive = unique
    .filter(item => !item.startsWith('!'))
    .sort((a, b) => NATURAL_COLLATOR.compare(a, b))
  const negated = unique
    .filter(item => item.startsWith('!'))
    .sort((a, b) => NATURAL_COLLATOR.compare(a.slice(1), b.slice(1)))

  return [...positive, ...negated]
}

/**
 * 将 .gitignore 原始文本整理为语义分组后的标准输出
 * @param rawText 原始文件内容
 * @param includeHeaders 是否输出分组注释标题
 * @returns 整理后的标准文本
 */
export const formatGitignoreText = (rawText: string, includeHeaders: boolean): string => {
  const eol = detectLineEnding(rawText)
  const buckets: Record<GroupKey, string[]> = {
    build: [],
    deps: [],
    editor: [],
    env: [],
    logs: [],
    other: [],
  }

  for (const rawLine of rawText.split(/\r?\n/)) {
    const trimmed = rawLine.trim()

    if (!trimmed || trimmed.startsWith('#')) continue

    const groupKey = classifyPattern(trimmed)

    buckets[groupKey].push(trimmed)
  }

  const orderedGroups: Array<{ header: string, items: string[] }> = [
    ...GROUP_DEFINITIONS.map(def => ({
      header: def.header,
      items: sortGroupPatterns(buckets[def.key]),
    })),
    {
      header: '# Other',
      items: sortGroupPatterns(buckets.other),
    },
  ].filter(section => section.items.length > 0)

  if (orderedGroups.length === 0) return ''

  const sections = orderedGroups.map(section =>
    includeHeaders
      ? [section.header, ...section.items].join(eol)
      : section.items.join(eol),
  )

  return `${sections.join(`${eol}${eol}`)}${eol}`
}

/**
 * 极简文本 SourceCode 实现，满足 ESLint Custom Language 契约
 */
class GitignoreSourceCode {
  public readonly ast: GitignoreAstNode
  public readonly lines: string[]
  public readonly text: string

  constructor (text: string, ast: GitignoreAstNode) {
    this.text = text
    this.ast = ast
    this.lines = text.split(/\r?\n/)
  }

  public getLoc (node: GitignoreAstNode) {
    return node.loc
  }

  public getRange (node: GitignoreAstNode): [number, number] {
    return node.range
  }

  public traverse () {
    return [
      { args: [this.ast], kind: 1, phase: 1, target: this.ast },
      { args: [this.ast], kind: 1, phase: 2, target: this.ast },
    ]
  }
}

/**
 * ESLint 原生 .gitignore 语言插件定义
 */
export const gitignoreLanguage: GitignoreLanguage = {
  columnStart: 0,
  createSourceCode (file: { body: string | Uint8Array }, parseResult: { ast?: unknown }) {
    return new GitignoreSourceCode(
      String(file.body),
      parseResult.ast as GitignoreAstNode,
    ) as unknown as SourceCode
  },
  fileType: 'text',
  lineStart: 1,
  nodeTypeKey: 'type',
  parse (file: { body: string | Uint8Array }) {
    const text = String(file.body)
    const lines = text.split(/\r?\n/)
    const lastLine = lines.at(-1) ?? ''
    const ast: GitignoreAstNode = {
      loc: {
        end: { column: lastLine.length, line: lines.length },
        start: { column: 0, line: 1 },
      },
      range: [0, text.length],
      text,
      type: 'GitignoreDocument',
    }

    return { ast, ok: true }
  },
  validateLanguageOptions () {
    /* 无额外语言选项需校验 */
  },
}

/**
 * @qwqo/karin/smart-gitignore 规则实现
 */
export const smartGitignoreRule: Rule.RuleModule = {
  create (context) {
    const rawOption = context.options[0] as undefined | { headers?: boolean }
    const includeHeaders = rawOption?.headers !== false

    return {
      GitignoreDocument (node: unknown) {
        const docNode = node as GitignoreAstNode
        const expected = formatGitignoreText(docNode.text, includeHeaders)

        if (!expected || expected === docNode.text) return

        context.report({
          fix (fixer) {
            return fixer.replaceTextRange([0, docNode.text.length], expected)
          },
          loc: {
            end: { column: 0, line: 1 },
            start: { column: 0, line: 1 },
          },
          message: '.gitignore 需按语义分组去重排列（支持 --fix 自动整理）',
        })
      },
    }
  },
  meta: {
    docs: {
      description: '自动按依赖、构建产物、环境变量、日志临时文件与编辑器分类整理 .gitignore 并保护 ! 反选规则',
    },
    fixable: 'code',
    schema: [
      {
        additionalProperties: false,
        properties: {
          headers: { type: 'boolean' },
        },
        type: 'object',
      },
    ],
    type: 'layout',
  },
}

/**
 * 包含 .gitignore 自定义语言与智能分组规则的轻量插件对象
 */
export const gitignoreLintPlugin: ESLint.Plugin = {
  languages: {
    gitignore: gitignoreLanguage,
  },
  meta: {
    name: '@qwqo/karin-gitignore',
    version: '0.1.2',
  },
  rules: {
    'smart-gitignore': smartGitignoreRule,
  },
}

/**
 * 基础语法与代码排版规则构建器
 * @description 基于 neostandard 提供无分号与单引号基线，默认开启逻辑分段空行、清爽单行守卫与类成员空行规范
 */

import { neostandard } from 'neostandard'

import { karinRulesPlugin } from '../rules/plugin'
import { JS_TS_FILES, TS_FILES, VUE_FILES } from '../constants'

import type { Linter } from 'eslint'
import type { ComplexityOptions, ConciseGuardOptions, KarinEslintOptions } from '../types'

/**
 * 纯 JavaScript 文件匹配模式
 */
const JS_ONLY_FILES: string[] = ['**/*.{js,mjs,cjs,jsx}']

/**
 * 解析当前启用的全量源码文件与 TypeScript 文件匹配列表
 * @param hasTs 是否启用 TypeScript
 * @param hasVue 是否启用 Vue
 * @returns 源码与 TS 文件匹配数组
 */
const resolveBaseFileGlobs = (
  hasTs: boolean,
  hasVue: boolean,
): { sourceFiles: string[], tsFiles: string[] } => {
  const baseFiles = hasTs ? JS_TS_FILES : JS_ONLY_FILES

  return {
    sourceFiles: hasVue ? [...baseFiles, ...VUE_FILES] : baseFiles,
    tsFiles: hasVue && hasTs ? [...TS_FILES, ...VUE_FILES] : TS_FILES,
  }
}

/**
 * 解析圈复杂度规则条目（默认 ['warn', 12]）
 * @param complexity 用户传入的圈复杂度选项
 * @returns ESLint 规则条目或 undefined
 */
const resolveComplexityRule = (
  complexity: KarinEslintOptions['complexity'],
): Linter.RuleEntry | undefined => {
  if (complexity === false) return undefined

  if (typeof complexity === 'number') return ['warn', complexity]

  const opts: ComplexityOptions = typeof complexity === 'object' ? complexity : {}

  return [opts.level ?? 'warn', opts.max ?? 12]
}

/**
 * 构建核心保留规则集
 * @param options 全局配置选项
 * @returns 规则映射表
 */
const buildRetainedRules = (options: KarinEslintOptions): Linter.RulesRecord => {
  const maxLines = options.maxLines ?? 500
  const rules: Linter.RulesRecord = {
    '@stylistic/comma-dangle': ['error', 'always-multiline'],
    curly: ['error', 'multi-line', 'consistent'],
    'for-direction': 'error',
    'max-lines': maxLines === false
      ? 'off'
      : ['warn', { max: maxLines, skipBlankLines: true, skipComments: true }],
    'no-constant-binary-expression': ['error', { checkRelationalComparisons: false }],
    'no-constructor-return': 'error',
    'no-dupe-else-if': 'error',
    'no-empty-static-block': 'error',
    'no-promise-executor-return': ['error', { allowVoid: false }],
    'no-unsafe-optional-chaining': ['error', { disallowArithmeticOperators: false }],
    'no-void': ['error', { allowAsStatement: true }],
  }

  const complexityRule = resolveComplexityRule(options.complexity)

  if (complexityRule) {
    rules.complexity = complexityRule
  }

  return rules
}

/**
 * 构建清爽单行守卫规则配置参数
 * @param conciseGuards 用户传入的单行守卫选项
 * @returns ESLint 规则配置元组
 */
const buildConciseGuardOption = (
  conciseGuards: KarinEslintOptions['conciseGuards'],
): Linter.RuleEntry => {
  if (conciseGuards === false) return ['error', { collapseGuards: false }]

  const guardOpts: ConciseGuardOptions = typeof conciseGuards === 'object' ? conciseGuards : {}

  return [
    'error',
    {
      collapseGuards: true,
      maxLength: guardOpts.maxLength ?? 80,
    },
  ]
}

/**
 * 构建语句分段空行配置块（默认全局开启：控制流与声明分段留白，连续声明与连续单行守卫允许紧邻）
 * @param prefix 配置名称前缀
 * @param statementPadding 语句分段空行选项
 * @param defaultFiles 默认生效文件列表
 * @returns 语句分段配置块数组
 */
const buildStatementPadding = (
  prefix: string,
  statementPadding: KarinEslintOptions['statementPadding'],
  defaultFiles: string[],
): Linter.Config[] => {
  const effective = statementPadding ?? true

  if (!effective) return []

  const files = Array.isArray(effective) ? effective : defaultFiles

  return [
    {
      files,
      name: `${prefix}/statement-padding`,
      rules: {
        '@stylistic/padding-line-between-statements': [
          'error',
          { blankLine: 'always', next: '*', prev: ['const', 'let', 'var'] },
          { blankLine: 'always', next: ['if', 'for', 'while', 'do', 'switch', 'try', 'return', 'throw'], prev: '*' },
          { blankLine: 'always', next: '*', prev: ['if', 'for', 'while', 'do', 'switch', 'try'] },
          { blankLine: 'any', next: ['const', 'let', 'var'], prev: ['const', 'let', 'var'] },
          { blankLine: 'any', next: 'if', prev: 'if' },
          { blankLine: 'always', next: '*', prev: 'multiline-block-like' },
          { blankLine: 'always', next: 'multiline-block-like', prev: '*' },
          { blankLine: 'any', next: ['case', 'default'], prev: ['case', 'default'] },
        ],
      },
    },
  ]
}

/**
 * 构建基础规则与排版规则配置块
 * @param options 全局配置选项
 * @returns ESLint 扁平配置数组
 */
export const createBaseConfig = (options: KarinEslintOptions = {}): Linter.Config[] => {
  const prefix = options.prefix ?? 'karin'
  const hasTs = options.typescript !== false
  const hasVue = Boolean(options.vue)
  const { sourceFiles, tsFiles } = resolveBaseFileGlobs(hasTs, hasVue)

  return [
    ...neostandard({
      env: options.env ?? ['node'],
      files: hasVue && !hasTs ? VUE_FILES : undefined,
      globals: options.globals,
      ...(hasTs ? { filesTs: tsFiles, ts: true } : { ts: false }),
    }),
    {
      files: sourceFiles,
      languageOptions: { ecmaVersion: 'latest' },
      linterOptions: {
        reportUnusedDisableDirectives: 'error',
        reportUnusedInlineConfigs: 'error',
      },
      name: `${prefix}/retained-rules`,
      rules: buildRetainedRules(options),
    },
    {
      files: sourceFiles,
      name: `${prefix}/layout`,
      plugins: {
        '@qwqo/karin': karinRulesPlugin,
      },
      rules: {
        '@qwqo/karin/concise-guard': buildConciseGuardOption(options.conciseGuards),
        '@stylistic/brace-style': ['error', '1tbs', { allowSingleLine: false }],
        '@stylistic/lines-between-class-members': [
          'error',
          {
            enforce: [
              { blankLine: 'always', next: 'method', prev: '*' },
              { blankLine: 'always', next: '*', prev: 'method' },
            ],
          },
          { exceptAfterOverload: true },
        ],
      },
    },
    ...buildStatementPadding(prefix, options.statementPadding, sourceFiles),
  ]
}

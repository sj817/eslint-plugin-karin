/**
 * Unicorn 精选白名单规则构建器
 * @description 弃用臃肿的 recommended 全量集，仅开启零误报的异步防坑、异常规范、现代 API 与数字字面量规则
 */

import unicorn from 'eslint-plugin-unicorn'

import { JS_TS_FILES, VUE_FILES } from '../constants'

import type { Linter } from 'eslint'
import type { FilenameCaseRule, KarinEslintOptions, UnicornOptions } from '../types'

/**
 * 数字不带下划线分隔符阈值配置
 */
const NO_SEPARATOR = { minimumDigits: Number.MAX_SAFE_INTEGER }

/**
 * 归一化文件名大小写配置为规则块数组
 * @param prefix 配置名称前缀
 * @param filenameCase 用户传入的文件名大小写选项
 * @returns 文件名大小写配置块数组
 */
const buildFilenameCaseConfigs = (
  prefix: string,
  filenameCase: UnicornOptions['filenameCase'],
): Linter.Config[] => {
  if (!filenameCase) return []

  const items: FilenameCaseRule[] = typeof filenameCase === 'string'
    ? [{ case: filenameCase }]
    : Array.isArray(filenameCase)
      ? filenameCase
      : [filenameCase]

  return items.map((item, index) => {
    const ruleOption: Record<string, unknown> = {}

    if (item.case) {
      ruleOption.case = item.case
    } else if (item.cases) {
      ruleOption.cases = item.cases
    }

    if (item.ignore) {
      ruleOption.ignore = item.ignore
    }

    return {
      files: item.files ?? JS_TS_FILES,
      name: items.length === 1 ? `${prefix}/filename-case` : `${prefix}/filename-case-${index + 1}`,
      rules: {
        'unicorn/filename-case': ['error', ruleOption],
      },
    }
  })
}

/**
 * 构建 Unicorn 精选白名单规则配置块
 * @param options 全局配置选项
 * @returns ESLint 扁平配置数组
 */
export const createUnicornConfig = (options: KarinEslintOptions = {}): Linter.Config[] => {
  if (options.unicorn === false) return []

  const prefix = options.prefix ?? 'karin'
  const files = options.vue ? [...JS_TS_FILES, ...VUE_FILES] : JS_TS_FILES
  const unicornOpts: UnicornOptions = typeof options.unicorn === 'object' ? options.unicorn : {}
  const rules: Linter.RulesRecord = {
    'unicorn/error-message': 'error',
    'unicorn/escape-case': 'error',
    'unicorn/new-for-builtins': 'error',
    'unicorn/no-accidental-bitwise-operator': 'error',
    'unicorn/no-array-fill-with-reference-type': 'error',
    'unicorn/no-async-promise-finally': 'error',
    'unicorn/no-await-in-promise-methods': 'error',
    'unicorn/no-duplicate-set-values': 'error',
    'unicorn/no-error-property-assignment': 'error',
    'unicorn/no-instanceof-builtins': 'error',
    'unicorn/no-invalid-fetch-options': 'error',
    'unicorn/no-invalid-remove-event-listener': 'error',
    'unicorn/no-lonely-if': 'error',
    'unicorn/no-new-buffer': 'error',
    'unicorn/no-single-promise-in-promise-methods': 'error',
    'unicorn/no-thenable': 'error',
    'unicorn/no-typeof-undefined': 'error',
    'unicorn/no-unnecessary-await': 'error',
    'unicorn/no-unsafe-buffer-conversion': 'error',
    'unicorn/no-useless-fallback-in-spread': 'error',
    'unicorn/no-useless-promise-resolve-reject': 'error',
    'unicorn/no-useless-spread': 'error',
    'unicorn/no-useless-undefined': ['error', { checkArguments: false }],
    'unicorn/no-zero-fractions': 'error',
    'unicorn/prefer-array-find': 'error',
    'unicorn/prefer-array-flat': 'error',
    'unicorn/prefer-array-flat-map': 'error',
    'unicorn/prefer-date-now': 'error',
    'unicorn/prefer-export-from': ['error', { checkUsedVariables: false }],
    'unicorn/prefer-node-protocol': unicornOpts.nodeProtocol === false ? 'off' : 'error',
    'unicorn/prefer-number-properties': 'error',
    'unicorn/prefer-optional-catch-binding': 'error',
    'unicorn/prefer-regexp-test': 'error',
    'unicorn/prefer-string-replace-all': 'error',
    'unicorn/prefer-string-slice': 'error',
    'unicorn/prefer-string-starts-ends-with': 'error',
    'unicorn/prefer-string-trim-start-end': 'error',
    'unicorn/prefer-structured-clone': 'error',
    'unicorn/prefer-type-error': 'error',
    'unicorn/throw-new-error': 'error',
  }

  if (!options.numericSeparators) {
    rules['unicorn/numeric-separators-style'] = [
      'error',
      {
        binary: NO_SEPARATOR,
        hexadecimal: NO_SEPARATOR,
        number: NO_SEPARATOR,
        octal: NO_SEPARATOR,
        onlyIfContainsSeparator: true,
      },
    ]
  }

  return [
    {
      files,
      name: `${prefix}/unicorn`,
      plugins: { unicorn },
      rules: {
        ...rules,
        ...unicornOpts.overrides,
      },
    },
    ...buildFilenameCaseConfigs(prefix, unicornOpts.filenameCase),
  ]
}

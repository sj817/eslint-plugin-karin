/**
 * JSON、JSONC、JSON5 与 package.json 键序排序规则构建器
 * @description 基于官方 @eslint/json 校验常规 JSON/JSONC/JSON5，并基于 eslint-plugin-jsonc 对 package.json 执行顶层键序与依赖字母序排序
 */

import json from '@eslint/json'
import { configs as jsoncConfigs } from 'eslint-plugin-jsonc'

import { JSON_FILES, JSON5_FILES, JSONC_FILES, PACKAGE_JSON_FILES } from '../constants'

import type { Linter } from 'eslint'
import type { JsonOptions, KarinEslintOptions } from '../types'

/**
 * package.json 顶层字段标准排序表
 */
const PACKAGE_JSON_TOP_LEVEL_ORDER: string[] = [
  'publisher',
  'name',
  'displayName',
  'type',
  'version',
  'private',
  'packageManager',
  'description',
  'author',
  'contributors',
  'license',
  'funding',
  'homepage',
  'repository',
  'bugs',
  'keywords',
  'categories',
  'sideEffects',
  'imports',
  'exports',
  'main',
  'module',
  'unpkg',
  'jsdelivr',
  'types',
  'typesVersions',
  'bin',
  'icon',
  'files',
  'engines',
  'activationEvents',
  'contributes',
  'scripts',
  'peerDependencies',
  'peerDependenciesMeta',
  'dependencies',
  'optionalDependencies',
  'devDependencies',
  'pnpm',
  'overrides',
  'resolutions',
  'husky',
  'simple-git-hooks',
  'lint-staged',
  'publishConfig',
]

/**
 * 构建 package.json 专属键序与依赖排序配置块
 * @param prefix 配置名称前缀
 * @returns ESLint 扁平配置数组
 */
const buildPackageJsonConfigs = (prefix: string): Linter.Config[] => {
  const baseConfigs = jsoncConfigs['flat/recommended-with-json'].map((item, index): Linter.Config => ({
    ...item,
    files: PACKAGE_JSON_FILES,
    name: `${prefix}/package-json-base-${index + 1}`,
  }))

  return [
    ...baseConfigs,
    {
      files: PACKAGE_JSON_FILES,
      name: `${prefix}/package-json-sort`,
      rules: {
        'jsonc/sort-keys': [
          'error',
          {
            order: PACKAGE_JSON_TOP_LEVEL_ORDER,
            pathPattern: '^$',
          },
          {
            order: { type: 'asc' },
            pathPattern: '^(?:dev|peer|optional|bundled)?[Dd]ependencies(?:Meta)?$',
          },
          {
            order: { type: 'asc' },
            pathPattern: '^(?:resolutions|overrides|pnpm.overrides)$',
          },
        ],
      },
    },
  ]
}

/**
 * 构建 JSON、JSONC、JSON5 与 package.json 扁平化配置块
 * @param options 全局配置选项
 * @returns ESLint 扁平配置数组
 */
export const createJsonConfig = (options: KarinEslintOptions = {}): Linter.Config[] => {
  if (options.json === false) return []

  const prefix = options.prefix ?? 'karin'
  const jsonOpts: JsonOptions = typeof options.json === 'object' ? options.json : {}
  const jsonFiles = jsonOpts.jsonFiles ?? JSON_FILES
  const jsoncFiles = jsonOpts.jsoncFiles ?? JSONC_FILES
  const json5Files = jsonOpts.json5Files ?? JSON5_FILES
  const enablePkgSort = jsonOpts.packageJsonSort !== false
  const baseRules: Linter.RulesRecord = {
    ...json.configs.recommended.rules,
    ...jsonOpts.overrides,
  }

  const jsonIgnores = enablePkgSort
    ? [...jsoncFiles, ...json5Files, ...PACKAGE_JSON_FILES]
    : [...jsoncFiles, ...json5Files]

  const configs: Linter.Config[] = [
    {
      files: jsonFiles,
      ignores: jsonIgnores,
      language: 'json/json',
      name: `${prefix}/json`,
      plugins: { json },
      rules: baseRules,
    },
    {
      files: jsoncFiles,
      language: 'json/jsonc',
      languageOptions: {
        allowTrailingCommas: true,
      },
      name: `${prefix}/jsonc`,
      plugins: { json },
      rules: baseRules,
    },
    {
      files: json5Files,
      language: 'json/json5',
      name: `${prefix}/json5`,
      plugins: { json },
      rules: baseRules,
    },
  ]

  if (enablePkgSort) {
    configs.push(...buildPackageJsonConfigs(prefix))
  }

  return configs
}

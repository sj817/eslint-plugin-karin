/**
 * TypeScript 语法与类型感知规则构建器
 * @description 配置类成员访问修饰符分组顺序、基于 projectService 的类型感知规则以及类型测试文件豁免
 */

import process from 'node:process'

import { TS_FILES, TYPE_TEST_FILES } from '../constants'

import type { Linter } from 'eslint'
import type { KarinEslintOptions, TypeScriptOptions } from '../types'

/**
 * 构建基于 projectService 的类型感知规则块列表
 * @param prefix 配置名称前缀
 * @param tsOpts TypeScript 配置项
 * @returns 类型感知配置块数组
 */
const buildTypeAwareConfigs = (prefix: string, tsOpts: TypeScriptOptions): Linter.Config[] => {
  const allowList = tsOpts.allowDefaultProject
  const projectService = allowList && allowList.length > 0
    ? { allowDefaultProject: allowList }
    : true
  const ignores = tsOpts.typeAwareIgnores && tsOpts.typeAwareIgnores.length > 0
    ? { ignores: tsOpts.typeAwareIgnores }
    : {}

  return [
    {
      files: TS_FILES,
      ...ignores,
      languageOptions: {
        parserOptions: {
          projectService,
          tsconfigRootDir: tsOpts.tsconfigRootDir ?? process.cwd(),
        },
      },
      name: `${prefix}/project-service`,
    },
    {
      files: TS_FILES,
      ...ignores,
      name: `${prefix}/typed`,
      rules: {
        '@typescript-eslint/await-thenable': 'error',
        '@typescript-eslint/no-floating-promises': ['error', { ignoreVoid: true }],
        '@typescript-eslint/no-implied-eval': 'error',
        '@typescript-eslint/no-misused-promises': [
          'error',
          { checksVoidReturn: { attributes: false } },
        ],
        '@typescript-eslint/no-unused-private-class-members': 'error',
        '@typescript-eslint/prefer-promise-reject-errors': [
          'error',
          { allowThrowingAny: true, allowThrowingUnknown: true },
        ],
        '@typescript-eslint/prefer-readonly': 'error',
        '@typescript-eslint/require-array-sort-compare': ['error', { ignoreStringArrays: true }],
        'no-implied-eval': 'off',
        'no-unused-private-class-members': 'off',
      },
    },
    {
      files: TYPE_TEST_FILES,
      ...ignores,
      name: `${prefix}/type-tests`,
      rules: {
        '@typescript-eslint/no-floating-promises': 'off',
      },
    },
  ]
}

/**
 * 构建 TypeScript 与类型感知配置块
 * @param options 全局配置选项
 * @returns ESLint 扁平配置数组
 */
export const createTypeScriptConfig = (options: KarinEslintOptions = {}): Linter.Config[] => {
  if (options.typescript === false) return []

  const prefix = options.prefix ?? 'karin'
  const tsOpts: TypeScriptOptions = typeof options.typescript === 'object' ? options.typescript : {}
  const configs: Linter.Config[] = [
    {
      files: TS_FILES,
      name: `${prefix}/class-members`,
      rules: {
        '@typescript-eslint/consistent-type-imports': [
          'error',
          { fixStyle: 'separate-type-imports', prefer: 'type-imports' },
        ],
        '@typescript-eslint/member-ordering': [
          'error',
          {
            default: [
              'signature',
              'static-field',
              'public-instance-field',
              'protected-instance-field',
              'private-instance-field',
              '#private-instance-field',
              'constructor',
            ],
          },
        ],
      },
    },
  ]

  if (tsOpts.typeAware !== false) {
    configs.push(...buildTypeAwareConfigs(prefix, tsOpts))
  }

  if (tsOpts.overrides && Object.keys(tsOpts.overrides).length > 0) {
    configs.push({
      files: TS_FILES,
      name: `${prefix}/typescript-overrides`,
      rules: tsOpts.overrides,
    })
  }

  return configs
}

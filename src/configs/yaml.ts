/**
 * YAML 配置文件规则构建器
 * @description 基于 eslint-plugin-yml 校验 .yml 与 .yaml 文件的缩进、重复键与语法规范
 */

import { configs as ymlConfigs } from 'eslint-plugin-yml'

import { YAML_FILES } from '../constants'

import type { Linter } from 'eslint'
import type { KarinEslintOptions, YamlOptions } from '../types'

/**
 * 构建 YAML 扁平化校验配置块
 * @param options 全局配置选项
 * @returns ESLint 扁平配置数组
 */
export const createYamlConfig = (options: KarinEslintOptions = {}): Linter.Config[] => {
  if (options.yaml === false) return []

  const prefix = options.prefix ?? 'karin'
  const yamlOpts: YamlOptions = typeof options.yaml === 'object' ? options.yaml : {}
  const files = yamlOpts.files ?? YAML_FILES
  const baseConfigs = options.prettier
    ? [...ymlConfigs['flat/recommended'], ...ymlConfigs['flat/prettier']]
    : ymlConfigs['flat/standard']

  const normalized = baseConfigs.map((item, index): Linter.Config => ({
    ...item,
    files,
    name: `${prefix}/yaml-${index + 1}`,
  }))

  if (!options.prettier) {
    normalized.push({
      files,
      name: `${prefix}/yaml-style`,
      rules: {
        'yml/quotes': ['error', { avoidEscape: true, prefer: 'single' }],
      },
    })
  }

  if (yamlOpts.overrides && Object.keys(yamlOpts.overrides).length > 0) {
    normalized.push({
      files,
      name: `${prefix}/yaml-overrides`,
      rules: yamlOpts.overrides,
    })
  }

  return normalized
}

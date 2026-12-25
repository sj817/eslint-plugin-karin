/**
 * TOML 配置文件规则构建器
 * @description 基于 eslint-plugin-toml 校验 Cargo.toml、wrangler.toml 等 TOML 文件的语法、重复键与缩进
 */

import { configs as tomlConfigs } from 'eslint-plugin-toml'

import { TOML_FILES } from '../constants'

import type { Linter } from 'eslint'
import type { KarinEslintOptions, TomlOptions } from '../types'

/**
 * 构建 TOML 扁平化校验配置块
 * @param options 全局配置选项
 * @returns ESLint 扁平配置数组
 */
export const createTomlConfig = (options: KarinEslintOptions = {}): Linter.Config[] => {
  if (options.toml === false) return []

  const prefix = options.prefix ?? 'karin'
  const tomlOpts: TomlOptions = typeof options.toml === 'object' ? options.toml : {}
  const files = tomlOpts.files ?? TOML_FILES
  const normalized = tomlConfigs['flat/standard'].map((item, index): Linter.Config => ({
    ...item,
    files,
    name: `${prefix}/toml-${index + 1}`,
  }))

  if (tomlOpts.overrides && Object.keys(tomlOpts.overrides).length > 0) {
    normalized.push({
      files,
      name: `${prefix}/toml-overrides`,
      rules: tomlOpts.overrides,
    })
  }

  return normalized
}

/**
 * 内置 Prettier 格式化配置与辅助函数
 * @description 提供与本规则库风格完全对齐的默认 Prettier 配置，支持在 ESLint 内置运行或作为独立 prettier.config.mjs 导出
 */

import type { Config as PrettierConfig } from 'prettier'

/**
 * 与 Karin 代码风格对齐的默认 Prettier 规则集
 */
export const DEFAULT_PRETTIER_OPTIONS: PrettierConfig = {
  arrowParens: 'avoid',
  endOfLine: 'lf',
  printWidth: 100,
  semi: false,
  singleQuote: true,
  tabWidth: 2,
  trailingComma: 'all',
  vueIndentScriptAndStyle: false,
}

/**
 * 在默认 Prettier 规范基础上生成自定义 Prettier 配置
 * @param overrides 需要覆盖的 Prettier 选项
 * @returns 合并后的 Prettier 配置对象
 */
export const definePrettierConfig = (overrides: PrettierConfig = {}): PrettierConfig => ({
  ...DEFAULT_PRETTIER_OPTIONS,
  ...overrides,
})

export default DEFAULT_PRETTIER_OPTIONS

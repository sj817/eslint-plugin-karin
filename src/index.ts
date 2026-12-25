/**
 * @qwqo/eslint-plugin-karin 统一出口
 * @description 提供 defineConfig 扁平化配置工厂、智能排序规则、Prettier 规则导出以及各独立规则模块构建器
 */

import { createCssConfig } from './configs/css'
import { createVueConfig } from './configs/vue'
import { createBaseConfig } from './configs/base'
import { createJsonConfig } from './configs/json'
import { createTestConfig } from './configs/test'
import { createTomlConfig } from './configs/toml'
import { createYamlConfig } from './configs/yaml'
import { createJsdocConfig } from './configs/jsdoc'
import { createReactConfig } from './configs/react'
import { createEditorConfig } from './configs/editor'
import { createRegexpConfig } from './configs/regexp'
import { createBrowserConfig } from './configs/browser'
import { createIgnoresConfig } from './configs/ignores'
import { createImportsConfig } from './configs/imports'
import { createUnicornConfig } from './configs/unicorn'
import { conciseGuardRule } from './rules/conciseGuard'
import { smartExportsRule } from './rules/smartExports'
import { smartImportsRule } from './rules/smartImports'
import { createMarkdownConfig } from './configs/markdown'
import { createPrettierConfig } from './configs/prettier'
import { createStrictExportsConfig } from './configs/exports'
import { createTypeScriptConfig } from './configs/typescript'
import { createGitignoreLintConfig } from './configs/gitignoreLint'
import { createPerfectionistConfig } from './configs/perfectionist'

import type { ESLint, Linter } from 'eslint'
import type { KarinEslintOptions } from './types'

/**
 * 生成完整且可按项目覆盖的 ESLint 扁平配置数组
 * @param options 通用预设开关与项目定制参数
 * @param userConfigs 追加在末尾的项目专属覆盖配置块
 * @returns ESLint 扁平配置数组
 */
export const defineConfig = (
  options: KarinEslintOptions = {},
  ...userConfigs: Linter.Config[]
): Linter.Config[] => [
  ...createIgnoresConfig(options),
  ...createBaseConfig(options),
  ...createImportsConfig(options),
  ...createPerfectionistConfig(options),
  ...createUnicornConfig(options),
  ...createRegexpConfig(options),
  ...createJsdocConfig(options),
  ...createTypeScriptConfig(options),
  ...createBrowserConfig(options),
  ...createReactConfig(options),
  ...createVueConfig(options),
  ...createTestConfig(options),
  ...createJsonConfig(options),
  ...createMarkdownConfig(options),
  ...createYamlConfig(options),
  ...createTomlConfig(options),
  ...createCssConfig(options),
  ...createGitignoreLintConfig(options),
  ...createStrictExportsConfig(options),
  ...createPrettierConfig(options),
  ...createEditorConfig(options),
  ...userConfigs,
]

/**
 * defineConfig 的语义化别名
 */
export const karin = defineConfig

/**
 * 标准 ESLint 插件对象，提供内置规则、元信息与常用静态预设集合
 */
export const plugin: ESLint.Plugin = {
  configs: {
    library: defineConfig({ strictExports: true }),
    prettier: defineConfig({ prettier: true }),
    react: defineConfig({ browser: true, react: true }),
    recommended: defineConfig(),
    vue: defineConfig({ browser: true, vue: true }),
  },
  meta: {
    name: '@qwqo/eslint-plugin-karin',
    version: '1.0.0',
  },
  rules: {
    'concise-guard': conciseGuardRule,
    'smart-exports': smartExportsRule,
    'smart-imports': smartImportsRule,
  },
}

export default defineConfig

export { createCssConfig } from './configs/css'
export { createVueConfig } from './configs/vue'
export { createBaseConfig } from './configs/base'
export { createJsonConfig } from './configs/json'
export { createTestConfig } from './configs/test'
export { createTomlConfig } from './configs/toml'
export { createYamlConfig } from './configs/yaml'
export { createJsdocConfig } from './configs/jsdoc'
export { createReactConfig } from './configs/react'
export { createRegexpConfig } from './configs/regexp'
export { createBrowserConfig } from './configs/browser'
export { createIgnoresConfig } from './configs/ignores'
export { createImportsConfig } from './configs/imports'
export { createUnicornConfig } from './configs/unicorn'
export { conciseGuardRule } from './rules/conciseGuard'
export { smartExportsRule } from './rules/smartExports'
export { smartImportsRule } from './rules/smartImports'
export { createMarkdownConfig } from './configs/markdown'
export { createPrettierConfig } from './configs/prettier'
export { createStrictExportsConfig } from './configs/exports'
export { createTypeScriptConfig } from './configs/typescript'
export { createGitignoreLintConfig } from './configs/gitignoreLint'
export { createPerfectionistConfig } from './configs/perfectionist'
export { createEditorConfig, isInEditorEnv } from './configs/editor'
export { DEFAULT_PRETTIER_OPTIONS, definePrettierConfig } from './prettier'
export { formatGitignoreText, gitignoreLanguage, smartGitignoreRule } from './rules/smartGitignore'
export { CSS_FILES, DEFAULT_IGNORES, DEFAULT_INTERNAL_PATTERN, GITIGNORE_FILES, JS_TS_FILES, JSON_FILES, JSON5_FILES, JSONC_FILES, JSX_TSX_FILES, MARKDOWN_FILES, PACKAGE_JSON_FILES, TEST_FILES, TOML_FILES, TS_FILES, TYPE_TEST_FILES, VUE_FILES, YAML_FILES } from './constants'

export type { ComplexityOptions, ConciseGuardOptions, CssOptions, FilenameCaseMultiple, FilenameCaseRule, FilenameCaseStyle, GitignoreLintOptions, GitignoreOptions, JsdocOptions, JsonOptions, KarinEslintOptions, MarkdownOptions, PrettierOptions, ReactOptions, RegexpOptions, RestrictedSyntaxEntry, StrictExportsOptions, TestOptions, TomlOptions, TypeScriptOptions, UnicornOptions, VueOptions, YamlOptions } from './types'

/**
 * 通用文件匹配与默认忽略常量
 * @description 定义 JavaScript、TypeScript、JSX、Vue 文件通配符与跨项目通用忽略路径
 */

/**
 * TypeScript 文件匹配模式
 */
export const TS_FILES: string[] = ['**/*.{ts,mts,cts,tsx}']

/**
 * JavaScript 与 TypeScript 全量源码匹配模式
 */
export const JS_TS_FILES: string[] = ['**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}']

/**
 * JSX 与 TSX 组件文件匹配模式
 */
export const JSX_TSX_FILES: string[] = ['**/*.{jsx,tsx}']

/**
 * Vue 单文件组件匹配模式
 */
export const VUE_FILES: string[] = ['**/*.vue']

/**
 * 标准 JSON 文件匹配模式
 */
export const JSON_FILES: string[] = ['**/*.json']

/**
 * 支持注释与尾逗号的 JSONC 文件匹配模式
 */
export const JSONC_FILES: string[] = [
  '**/*.jsonc',
  '**/tsconfig.json',
  '**/tsconfig.*.json',
  '**/jsconfig.json',
  '**/jsconfig.*.json',
  '**/.vscode/*.json',
]

/**
 * JSON5 文件匹配模式
 */
export const JSON5_FILES: string[] = ['**/*.json5']

/**
 * Markdown 文档匹配模式
 */
export const MARKDOWN_FILES: string[] = ['**/*.md']

/**
 * YAML 配置文件匹配模式
 */
export const YAML_FILES: string[] = ['**/*.{yml,yaml}']

/**
 * package.json 文件匹配模式
 */
export const PACKAGE_JSON_FILES: string[] = ['**/package.json']

/**
 * TOML 配置文件匹配模式
 */
export const TOML_FILES: string[] = ['**/*.toml']

/**
 * CSS 样式文件匹配模式
 */
export const CSS_FILES: string[] = ['**/*.css']

/**
 * .gitignore 文件匹配模式
 */
export const GITIGNORE_FILES: string[] = ['**/.gitignore']

/**
 * 单元测试与规范测试文件匹配模式
 */
export const TEST_FILES: string[] = [
  '**/*.{test,spec}.{js,mjs,cjs,jsx,ts,mts,cts,tsx}',
  '**/__tests__/**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}',
]

/**
 * 类型测试文件匹配模式
 */
export const TYPE_TEST_FILES: string[] = ['**/*.test-d.ts']

/**
 * 严格具名导出默认豁免模式（包含各类配置文件、类型声明与 Vue 单文件组件）
 */
export const CONFIG_FILE_IGNORES: string[] = [
  '**/*.config.{js,mjs,cjs,ts,mts,cts}',
  '**/*.d.ts',
  '**/*.vue',
]

/**
 * 默认内部包与路径别名匹配正则
 */
export const DEFAULT_INTERNAL_PATTERN: string[] = ['^@/', '^~/']

/**
 * 跨项目通用的构建产物、缓存与临时目录忽略列表
 */
export const DEFAULT_IGNORES: string[] = [
  '**/node_modules/**',
  '**/dist/**',
  '**/build/**',
  '**/out/**',
  '**/target/**',
  '**/coverage/**',
  '**/.turbo/**',
  '**/.cache/**',
  '**/.next/**',
  '**/.nuxt/**',
  '**/.output/**',
  '**/.vercel/**',
  '**/.svelte-kit/**',
  '**/.vitepress/cache/**',
  '**/.vitepress/dist/**',
  '**/*.min.js',
  '**/package-lock.json',
  '**/pnpm-lock.yaml',
  '**/yarn.lock',
  'temp/**',
  'logs/**',
  'data/**',
  'lib/**',
]

/**
 * 忽略仓库根目录脚本但保留 ESLint 配置自身的规则列表
 */
export const ROOT_CONFIG_IGNORES: string[] = [
  '*.{js,mjs,cjs,ts,mts,cts}',
  '!eslint.config.{js,mjs,cjs,ts,mts,cts}',
]

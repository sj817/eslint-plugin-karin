/**
 * 配置工厂选项与模块参数类型定义
 * @description 为 defineConfig 及各独立规则预设构建器提供完整的类型约束与智能提示
 */

import type { Linter } from 'eslint'
import type { NeostandardOptions } from 'neostandard'
import type { Config as PrettierConfig } from 'prettier'

/**
 * 函数圈复杂度配置选项
 */
export interface ComplexityOptions {
  /** 规则告警级别，默认 'warn' */
  level?: 'error' | 'warn'
  /** 允许的最大圈复杂度上限，默认 12 */
  max?: number
}

/**
 * 清爽单行守卫配置选项
 */
export interface ConciseGuardOptions {
  /** 收拢后单行允许的最大字符长度（含缩进），默认 80 */
  maxLength?: number
}

/**
 * CSS 样式规则集配置选项
 */
export interface CssOptions {
  /** 生效的文件匹配模式，默认匹配所有 .css */
  files?: string[]
  /** 自定义规则覆盖 */
  overrides?: Linter.RulesRecord
  /** 是否开启宽容解析模式以兼容非标准扩展语法，默认 true */
  tolerant?: boolean
}

/**
 * Unicorn 支持的多文件名大小写组合映射
 */
export interface FilenameCaseMultiple {
  /** 允许小驼峰命名 */
  camelCase?: boolean
  /** 允许短横线命名 */
  kebabCase?: boolean
  /** 允许大驼峰命名 */
  pascalCase?: boolean
  /** 允许下划线命名 */
  snakeCase?: boolean
}

/**
 * 按目录定制的文件名大小写规则项
 */
export interface FilenameCaseRule {
  /** 单一命名风格 */
  case?: FilenameCaseStyle
  /** 多种允许的命名风格 */
  cases?: FilenameCaseMultiple
  /** 生效的文件匹配模式 */
  files?: string[]
  /** 忽略的文件名正则字符串列表 */
  ignore?: string[]
}

/**
 * Unicorn 支持的单一文件名大小写风格
 */
export type FilenameCaseStyle = 'camelCase' | 'kebabCase' | 'pascalCase' | 'snakeCase'

/**
 * .gitignore 文件智能分组校验配置选项
 */
export interface GitignoreLintOptions {
  /** 生效的文件匹配模式，默认匹配所有 .gitignore */
  files?: string[]
  /** 是否自动输出 # Dependencies 等语义分组注释标题，默认 true */
  headers?: boolean
  /** 自定义规则覆盖 */
  overrides?: Linter.RulesRecord
}

/**
 * .gitignore 自动继承配置选项
 */
export interface GitignoreOptions {
  /** 指定要读取的 .gitignore 文件路径，默认读取当前目录 .gitignore */
  files?: string | string[]
  /** 当 .gitignore 文件不存在时是否抛出异常，默认 false */
  strict?: boolean
  /** 动态取消忽略的路径列表（自动补 ! 前缀并置于全局 ignores 末尾，便于临时调试被忽略文件） */
  unignore?: string[]
}

/**
 * JSDoc 注释契约规则集配置选项
 */
export interface JsdocOptions {
  /** 生效的文件匹配模式，默认匹配所有 JS、TS 与已启用的 Vue 文件 */
  files?: string[]
  /** 自定义规则覆盖 */
  overrides?: Linter.RulesRecord
}

/**
 * JSON、JSONC 与 JSON5 规则集配置选项
 */
export interface JsonOptions {
  /** JSON5 文件模式，默认匹配所有 .json5 */
  json5Files?: string[]
  /** 允许注释与尾逗号的 JSONC 文件模式，默认覆盖 tsconfig、jsconfig、.vscode 与 .jsonc */
  jsoncFiles?: string[]
  /** 标准严格 JSON 文件模式，默认匹配所有 .json（自动排除 jsoncFiles、json5Files 与已排序的 package.json） */
  jsonFiles?: string[]
  /** 自定义规则覆盖 */
  overrides?: Linter.RulesRecord
  /** 是否对 package.json 自动执行顶层字段与依赖字母序排序，默认 true */
  packageJsonSort?: boolean
}

/**
 * Karin 通用 ESLint 配置工厂总选项
 */
export interface KarinEslintOptions {
  /** 浏览器环境配置，传 true 全局注入浏览器全局变量，传路径数组则仅作用于前端子目录 */
  browser?: boolean | string[]
  /** 函数圈复杂度上限，默认 ['warn', 12]，传数字按 warn 级别定制上限，传对象可指定 level 与 max，传 false 关闭 */
  complexity?: boolean | ComplexityOptions | number
  /** 是否将简单的提前退出块（如 if (!ready) { return }）自动精简为单行守卫，默认 true */
  conciseGuards?: boolean | ConciseGuardOptions
  /** 是否启用官方 @eslint/css 校验 CSS 文件，默认 false 按需开启 */
  css?: boolean | CssOptions
  /** 运行时环境列表，透传给 neostandard，默认 ['node'] */
  env?: NeostandardOptions['env']
  /** 是否自动继承项目根目录 .gitignore 中的忽略规则，默认 true */
  gitignore?: boolean | GitignoreOptions
  /** 是否开启 .gitignore 文件本身的智能语义分组与去重整理，默认 false */
  gitignoreLint?: boolean | GitignoreLintOptions
  /** 额外声明的全局变量列表，透传给 neostandard */
  globals?: NeostandardOptions['globals']
  /** 是否忽略仓库根目录下的零散配置文件（保留 eslint.config.* 参与自检），默认 false */
  ignoreRootConfigs?: boolean
  /** 在默认忽略列表基础上追加的忽略路径模式 */
  ignores?: string[]
  /** 导入与重导出排序中归为 internal 分组的包名或路径别名正则，默认 ['^@/', '^~/'] */
  internalPattern?: string[]
  /** 是否处于编辑器实时运行环境，未传时自动探测 VS Code / JetBrains / Neovim（CI 中强制为 false） */
  isInEditor?: boolean
  /** 是否启用 JSDoc 注释契约校验，默认 false 按需开启 */
  jsdoc?: boolean | JsdocOptions
  /** 是否启用 JSON、JSONC、JSON5 校验与 package.json 键序排序，默认 true */
  json?: boolean | JsonOptions
  /** 是否启用 Markdown 文档校验（GFM 语法与可选代码块检查），默认 true */
  markdown?: boolean | MarkdownOptions
  /** 单文件最大有效代码行数（跳过空行与注释），默认 500，传 false 关闭 */
  maxLines?: false | number
  /** 是否允许数字字面量使用下划线分隔符（如 30_000），默认 false 自动修复为完整数字 */
  numericSeparators?: boolean
  /** 配置块名称前缀，用于在 config-inspector 中标识规则来源，默认 'karin' */
  prefix?: string
  /** 是否启用内置 Prettier 格式化并自动关闭冲突的排版规则，默认 false */
  prettier?: boolean | PrettierOptions
  /** 是否启用 React、React Hooks 与 Fast Refresh 规则集，默认 false */
  react?: boolean | ReactOptions
  /** 是否启用正则表达式安全与防 ReDoS 检查，默认 true */
  regexp?: boolean | RegexpOptions
  /** 是否开启对象字面量属性排序，默认 false */
  sortObjects?: boolean
  /** 语句间逻辑分段空行规范，默认 true 全局开启，传 false 关闭，传路径数组则仅作用于指定目录 */
  statementPadding?: boolean | string[]
  /** 是否启用严格具名导出模式（禁止 export default 与 export *），默认 false */
  strictExports?: boolean | StrictExportsOptions
  /** 是否启用测试文件专项治理（禁止 .only、重复标题并自动放宽行数与复杂度），默认 true */
  test?: boolean | TestOptions
  /** 是否启用 TOML 配置文件校验，默认 true */
  toml?: boolean | TomlOptions
  /** TypeScript 语法、导入解析与类型感知配置，默认 true */
  typescript?: boolean | TypeScriptOptions
  /** Unicorn 精选高价值白名单规则配置，默认 true */
  unicorn?: boolean | UnicornOptions
  /** 是否启用 Vue 3 单文件组件规则集，默认 false */
  vue?: boolean | VueOptions
  /** 是否启用 YAML 配置文件校验，默认 true */
  yaml?: boolean | YamlOptions
}

/**
 * Markdown 文档规则集配置选项
 */
export interface MarkdownOptions {
  /** 是否提取并校验 Markdown 围栏代码块中的 JS 与 TS 片段，默认 false */
  codeBlocks?: boolean
  /** 生效的文件匹配模式，默认匹配所有 .md */
  files?: string[]
  /** 解析方言，默认 'gfm'（GitHub Flavored Markdown） */
  language?: 'commonmark' | 'gfm'
  /** 自定义规则覆盖 */
  overrides?: Linter.RulesRecord
}

/**
 * Prettier 集成配置选项
 */
export interface PrettierOptions {
  /** 生效的文件匹配模式，默认匹配所有 JS、TS、JSX 与已启用的 Vue 文件 */
  files?: string[]
  /** 覆盖内置默认 Prettier 格式选项 */
  options?: PrettierConfig
  /** 是否读取项目本地的 .prettierrc 配置文件，默认 false 以统一使用内置规范 */
  usePrettierrc?: boolean
}

/**
 * React 与 React Hooks 规则集配置选项
 */
export interface ReactOptions {
  /** 生效的文件匹配模式，默认匹配所有 jsx 与 tsx */
  files?: string[]
  /** 自定义规则覆盖 */
  overrides?: Linter.RulesRecord
  /** 是否启用 react-refresh/only-export-components 热更新守卫，默认 true */
  refresh?: boolean
}

/**
 * 正则表达式安全检查配置选项
 */
export interface RegexpOptions {
  /** 生效的文件匹配模式，默认匹配所有 JS、TS 与已启用的 Vue 文件 */
  files?: string[]
  /** 自定义规则覆盖 */
  overrides?: Linter.RulesRecord
}

/**
 * 自定义 AST 语法限制条目
 */
export interface RestrictedSyntaxEntry {
  /** 违规提示信息 */
  message: string
  /** AST 选择器表达式 */
  selector: string
}

/**
 * 严格具名导出模式配置选项
 */
export interface StrictExportsOptions {
  /** 追加的自定义 AST 语法限制列表 */
  extraRestrictedSyntax?: RestrictedSyntaxEntry[]
  /** 生效的文件匹配模式，默认匹配全部源码文件 */
  files?: string[]
  /** 豁免默认导出限制的文件模式，未传时默认豁免配置文件、类型声明与 Vue 组件 */
  ignores?: string[]
}

/**
 * 测试文件专项治理配置选项
 */
export interface TestOptions {
  /** 生效的测试文件匹配模式 */
  files?: string[]
  /** 自定义规则覆盖 */
  overrides?: Linter.RulesRecord
}

/**
 * TOML 配置文件规则集配置选项
 */
export interface TomlOptions {
  /** 生效的文件匹配模式，默认匹配所有 .toml */
  files?: string[]
  /** 自定义规则覆盖 */
  overrides?: Linter.RulesRecord
}

/**
 * TypeScript 与类型感知配置选项
 */
export interface TypeScriptOptions {
  /** 未纳入 tsconfig 但交给默认项目做类型检查的零散脚本列表 */
  allowDefaultProject?: string[]
  /** 自定义规则覆盖 */
  overrides?: Linter.RulesRecord
  /** 传给 eslint-import-resolver-typescript 的 tsconfig 路径或路径列表 */
  projects?: string | string[]
  /** tsconfig 解析根目录，默认取当前工作目录 */
  tsconfigRootDir?: string
  /** 是否开启基于 projectService 的类型感知规则，默认 true */
  typeAware?: boolean
  /** 豁免类型感知检查（自动跳过 projectService 与全部 typed 规则）的文件模式列表 */
  typeAwareIgnores?: string[]
}

/**
 * Unicorn 精选规则集配置选项
 */
export interface UnicornOptions {
  /** 全局或分目录的文件名大小写规范 */
  filenameCase?: FilenameCaseRule | FilenameCaseRule[] | FilenameCaseStyle
  /** 是否强制 Node 内置模块使用 node: 协议前缀，默认 true */
  nodeProtocol?: boolean
  /** 自定义规则覆盖 */
  overrides?: Linter.RulesRecord
}

/**
 * Vue 3 单文件组件规则集配置选项
 */
export interface VueOptions {
  /** 顶层标签排列顺序，默认允许 script 与 template 居前、style 居末 */
  blockOrder?: Array<string | string[]>
  /** 是否自动为 .vue 文件注入浏览器全局变量，默认 true */
  browser?: boolean
  /** 生效的文件匹配模式，默认匹配所有 .vue 单文件组件 */
  files?: string[]
  /** 是否强制组件名为多单词（如 UserCard），默认 false 以兼容 App.vue 与路由页 index.vue */
  multiWordComponentNames?: boolean
  /** 自定义规则覆盖 */
  overrides?: Linter.RulesRecord
  /** 是否对 .vue 文件启用基于 tsconfig 的类型感知检查，默认 false 以实现零配置开箱即用 */
  typeAware?: boolean
}

/**
 * YAML 配置文件规则集配置选项
 */
export interface YamlOptions {
  /** 生效的文件匹配模式，默认匹配所有 .yml 与 .yaml */
  files?: string[]
  /** 自定义规则覆盖 */
  overrides?: Linter.RulesRecord
}

# @qwqo/eslint-plugin-karin

开箱即用的 StandardJS 现代全栈风格 ESLint 配置工厂——基于 `neostandard` 打造，单包内置 TypeScript、Vue 3、React 19、Prettier 与多格式校验

## 快速上手

### 安装

pnpm：

```bash
pnpm add -D @qwqo/eslint-plugin-karin
```

npm：

```bash
npm install -D @qwqo/eslint-plugin-karin
```

yarn：

```bash
yarn add -D @qwqo/eslint-plugin-karin
```

- 需确保项目已安装 `eslint >= 9.10.0`（尚未安装时一并补装 `eslint`）
- TypeScript 项目直接复用现有 `typescript >= 5.0.0`，无需重复安装
- **无需安装 `jiti`**：推荐使用原生 ESM `eslint.config.mjs`（搭配 `// @ts-check`）；Node.js 22.18+ / 24 已原生支持 TS 配置文件

### 一键初始化 CLI

内置零依赖 CLI，自动探测项目中的 TypeScript、Vue、React 与 Prettier 依赖，一键生成 `eslint.config.mjs` 与防冲突 `.vscode/settings.json`：

pnpm：

```bash
pnpm dlx @qwqo/eslint-plugin-karin --vscode
```

npm：

```bash
npx @qwqo/eslint-plugin-karin --vscode
```

yarn：

```bash
yarn dlx @qwqo/eslint-plugin-karin --vscode
```

| 参数 | 说明 |
| --- | --- |
| `--vscode` | 同步生成/合并防冲突 `.vscode/settings.json`（关闭 `formatOnSave` 与 TS `organizeImports`，仅手动保存触发 ESLint 修复） |
| `--dry-run` | 仅预览生成结果，不写入磁盘 |
| `--force` | 覆盖已存在的 `eslint.config.mjs` |
| `-h, --help` | 显示命令行帮助 |

### 极简配置

```js
// @ts-check
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig()
```

## 给 AI Agent 的提示词模板

点击代码块右上角复制，直接发给 **Claude Code / Cursor / Codex / Antigravity** 等编程代理即可自动完成接入或迁移：

```text
请帮我把当前项目的 ESLint 统一接入/迁移到 `@qwqo/eslint-plugin-karin`：

1. 根据当前仓库锁文件（pnpm-lock.yaml / package-lock.json / yarn.lock / bun.lock*）自动识别包管理器，后续所有安装与执行命令一律使用对应包管理器
2. 检查 package.json 中是否已安装 eslint（需 >= 9.10.0）与 typescript（TS 项目需 >= 5.0.0），安装 `@qwqo/eslint-plugin-karin` 为开发依赖（尚未安装 eslint 时再补装，不要覆写已有 typescript 版本）
3. 清理旧版 .eslintrc* 与已被本预设内置的冗余 ESLint 插件依赖（如 neostandard、eslint-plugin-import-x、eslint-plugin-perfectionist、eslint-plugin-unicorn、eslint-plugin-vue、@eslint-react、eslint-plugin-react-hooks、eslint-config-prettier、eslint-plugin-prettier 等）
4. 在根目录创建或更新 `eslint.config.mjs`（顶部加 `// @ts-check`），按项目技术栈配置 `defineConfig({...})`：
   - Vue 3 项目开启 `vue: true`，React 项目开启 `react: true` 与 `browser: true`
   - 若项目使用 Prettier，开启 `prettier: true` 并在 `prettier.config.mjs` 复用 `@qwqo/eslint-plugin-karin/prettier`
   - 若存在路径别名（如 `@/`、`~/` 或 Monorepo 内部包），配置 `internalPattern`
   - 若有多份 tsconfig.json 或未纳入 tsconfig 的脚本，配置 `typescript.projects` / `typescript.allowDefaultProject`
5. 通过对应包管理器的 dlx/npx 执行 `@qwqo/eslint-plugin-karin --vscode --dry-run` 参考推荐配置，更新 `.vscode/settings.json`（确保 `editor.formatOnSave: false`、`source.fixAll.eslint: "explicit"`、`source.organizeImports: "never"` 避免自动保存打架）
6. 确保 package.json 包含 `lint` 与 `lint:fix` 脚本，先运行 lint 输出检查汇总，确认无误后再决定是否执行 `--fix`
```

## 常用场景配置

### Vue 3 + Prettier

```js
// @ts-check
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  prettier: true,
  vue: true,
})
```

如需供编辑器或 CLI 复用同一套 Prettier 规则，新建 `prettier.config.mjs`：

```js
export { default } from '@qwqo/eslint-plugin-karin/prettier'
```

### React 19 + CSS

```js
// @ts-check
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  browser: true,
  css: true,
  react: true,
})
```

### 全栈 Monorepo

```js
// @ts-check
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  browser: ['apps/webui/**/*.{ts,tsx}'],
  ignoreRootConfigs: true,
  internalPattern: ['^karin(/.*)?$', '^@karin/'],
  react: true,
  strictExports: {
    files: ['packages/**/*.ts'],
  },
  typescript: {
    tsconfigRootDir: import.meta.dirname,
    typeAwareIgnores: ['**/*.config.{ts,mts,cts}', '**/e2e/**', '**/scripts/**'],
  },
  unicorn: {
    filenameCase: [
      { case: 'camelCase', files: ['packages/tools/**/*.ts'] },
    ],
  },
})
```

## 核心特性

- **智能金字塔导入与重导出**：内置 `@qwqo/karin/smart-imports` 与 `@qwqo/karin/smart-exports`，自动按分段合并同源导入、短到长正金字塔排序、多行置底
- **清爽单行守卫与分段留白**：内置 `@qwqo/karin/concise-guard` 与逻辑空行，将简单早退块自动折叠为 `if (!ready) return`
- **双排版模式**：默认极速原生 `@stylistic`（无分号、单引号、多行尾逗号），支持 `prettier: true` 一键切换
- **Unicorn 41 条精选白名单**：弃用臃肿的 299 条 `recommended`，只留零误报防坑规则与数字分隔符规范
- **全格式与工程护栏**：开箱覆盖 TypeScript、Vue 3、React 19、Vitest、JSON / `package.json` 排序、Markdown、YAML、TOML、Regexp，按需支持 CSS、JSDoc 与 `.gitignore` 智能分组
- **编辑器友好**：内置 `isInEditor` 自动感知与 `.gitignore` 动态 `unignore` 调试覆盖

## 配置项速查（`KarinEslintOptions`）

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `gitignore` | `boolean \| GitignoreOptions` | `true` | 自动继承 `.gitignore`，支持 `unignore: [...]` 临时取消忽略便于调试 |
| `ignores` | `string[]` | `[]` | 在内置通用忽略目录基础上追加忽略项 |
| `ignoreRootConfigs` | `boolean` | `false` | 忽略仓库根目录下的配置文件，但保留 `eslint.config.*` 自身受检 |
| `internalPattern` | `string[]` | `['^@/', '^~/']` | 导入/重导出排序中归入 `internal` 分组的包名或路径别名正则 |
| `conciseGuards` | `boolean \| ConciseGuardOptions` | `true` | 将简单三行早退块自动折叠为单行守卫 `if (!ok) return` |
| `statementPadding` | `boolean \| string[]` | `true` | 语句间逻辑分段空行规则，默认全局开启，可传 `false` 关闭或限定目录 |
| `complexity` | `boolean \| number \| ComplexityOptions` | `['warn', 12]` | 函数圈复杂度上限，默认 `warn` 级别 12，支持 `{ level, max }` 或 `false` |
| `maxLines` | `number \| false` | `500` | 单文件最大有效行数（跳过空行与注释），默认 `warn`，传 `false` 关闭 |
| `numericSeparators` | `boolean` | `false` | 是否允许 `30_000` 数字分隔符；默认 `false` 自动去除分隔符 |
| `typescript` | `boolean \| TypeScriptOptions` | `true` | 控制 TS 解析器、`projects`、`typeAware`、`typeAwareIgnores` 等 |
| `unicorn` | `boolean \| UnicornOptions` | `true` | 控制 Unicorn 41 条精选白名单、`nodeProtocol` 及 `filenameCase` |
| `regexp` | `boolean \| RegexpOptions` | `true` | 正则表达式安全与防 ReDoS 检查 |
| `test` | `boolean \| TestOptions` | `true` | Vitest 测试文件治理（禁 `.only`、禁重复标题并放宽行数与复杂度） |
| `json` | `boolean \| JsonOptions` | `true` | JSON/JSONC/JSON5 校验与 `package.json` 顶层键序/依赖自动排序 |
| `markdown` | `boolean \| MarkdownOptions` | `true` | Markdown GFM 结构与链接校验，支持 `codeBlocks: true` |
| `yaml` | `boolean \| YamlOptions` | `true` | YAML 配置文件校验（默认单引号与 2 空格缩进，自动兼容 Prettier） |
| `toml` | `boolean \| TomlOptions` | `true` | TOML 配置文件校验 |
| `css` | `boolean \| CssOptions` | `false` | 按需开启官方 `@eslint/css` 样式校验（默认宽容解析模式） |
| `jsdoc` | `boolean \| JsdocOptions` | `false` | 按需开启 JSDoc 参数名对齐与标签契约校验 |
| `gitignoreLint` | `boolean \| GitignoreLintOptions` | `false` | 按需开启 `.gitignore` 语义分组、去重与 `!` 反选保护 |
| `prettier` | `boolean \| PrettierOptions` | `false` | 开启内置 Prettier 格式化并自动加载 `eslint-config-prettier` 消除冲突 |
| `vue` | `boolean \| VueOptions` | `false` | 开启 Vue 3 单文件组件支持（含 `<script setup lang="ts">` 解析） |
| `react` | `boolean \| ReactOptions` | `false` | 开启 `@eslint-react`、`react-hooks` 与 `react-refresh` 热更新守卫 |
| `browser` | `boolean \| string[]` | `false` | 全局或针对指定前端子目录注入 `globals.browser` |
| `strictExports` | `boolean \| StrictExportsOptions` | `false` | 禁止 `export default` 与 `export *`（自动豁免 `*.config.*`、`*.d.ts`、`*.vue`） |
| `sortObjects` | `boolean` | `false` | 是否对普通对象字面量属性名做自然排序 |
| `isInEditor` | `boolean` | 自动探测 | 编辑器实时环境自动柔化半成品代码误伤规则（CI 中恒为 `false`） |
| `env` / `globals` / `prefix` | — | `['node']` / — / `'karin'` | 透传 `neostandard` 环境、全局变量与配置块名称前缀 |

## 本地文档站与样板库

```bash
pnpm run docs:dev
pnpm run docs:build
```

- **文档站**：[`docs/`](./docs)（80+ 篇独立规则手册与实战指南）
- **真实样板库**：[`examples/node-ts`](./examples/node-ts) · [`examples/react-ts`](./examples/react-ts) · [`examples/vue3-prettier`](./examples/vue3-prettier) · [`examples/monorepo`](./examples/monorepo)

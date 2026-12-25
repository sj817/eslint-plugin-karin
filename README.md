# @qwqo/eslint-plugin-karin

面向现代 TypeScript、Node.js、Vue 3、React 与多包 Monorepo 的通用扁平化（Flat Config）ESLint 配置工厂。

所有底层插件（`neostandard`、`import-x`、`perfectionist`、`unicorn`、`eslint-plugin-vue`、`@eslint-react`、`react-hooks`、`prettier`）均已内置为直接依赖，下游项目**只需安装这一个预设包即可开箱即用**。

## 核心特性

- **代码基线与双排版模式**：默认基于 `neostandard` + `@stylistic`（无分号、单引号、多行尾逗号、一行一语句、`1tbs` 禁单行大括号）；同时内置 **Prettier 一键切换模式**（`prettier: true` 自动关闭冲突规则并应用统一格式，支持 `@qwqo/eslint-plugin-karin/prettier` 子路径复用）
- **数字字面量自动规范化**：默认禁止 `30_000` 数字下划线分隔符，`eslint --fix` 自动修复为完整数字 `30000`（可通过 `numericSeparators: true` 放行）
- **智能三段式导入与两段式重导出金字塔**：内置 `@qwqo/karin/smart-imports` 与 `@qwqo/karin/smart-exports` 原生规则——`import` 按 `[副作用置顶] -> [node: + 第三方] -> [内部包 + 相对路径] -> [type]` 分段，`export` 按 `[全部值重导出] -> [export type]` 分段；段内单行由短到长排成正金字塔、多行大括号自动置底压阵、同源重复导入自动合并、同长度按语义权重稳定兜底
- **清爽单行守卫与逻辑呼吸留白**：默认开启 `@qwqo/karin/concise-guard` 与智能分段空行——自动将冗余三行 `if (!ready) { return }` 收拢为清爽的 `if (!ready) return`，并在控制流、声明组与返回语句之间自动补齐呼吸空行
- **Unicorn 41 条精选白名单**：彻底弃用 `unicorn.configs.recommended` 的 299 条主观洁癖规则，仅启用零误报的异步并发防坑、`node:` 前缀、引用防坑、Error 规范与现代 API 规则
- **全栈框架覆盖**：开箱支持 **TypeScript 类型感知**（`projectService`）、**Vue 3**（`<script setup lang="ts">` + SFC 模板）、**React + Hooks** 与**严格具名导出模式**（`strictExports`）

## 安装

```bash
pnpm add -D @qwqo/eslint-plugin-karin
```

- 需确保项目已安装 `eslint >= 9.10.0`（尚未安装时执行 `pnpm add -D eslint`）
- TypeScript 项目直接复用现有 `typescript >= 5.0.0` 即可，无需重复安装
- **无需安装 `jiti`**：推荐使用原生 ESM 的 `eslint.config.mjs`（搭配 `// @ts-check`）；若使用 `eslint.config.ts`，Node.js 22.18+ / 24 已原生支持运行 TS（配合 ESLint `--flag unstable_native_nodejs_ts_config`），仅旧版 Node 20 在未开启原生 Flag 时才需按需安装 `jiti`

## 快速上手

### 1. 标准 Node.js / TypeScript 项目

```ts
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig()
```

### 2. Vue 3 + TypeScript + Prettier 项目

```ts
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  prettier: true,
  vue: true,
})
```

若还需供编辑器或 CLI 复用同一套 Prettier 配置，在根目录新建 `prettier.config.mjs`：

```js
export { default } from '@qwqo/eslint-plugin-karin/prettier'
```

### 3. React + TypeScript 项目

```ts
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  browser: true,
  react: true,
})
```

### 4. 全栈 Monorepo（多子包 + 内部包分组 + 严格具名导出）

```ts
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  browser: ['apps/webui/**/*.{ts,tsx}'],
  ignoreRootConfigs: true,
  internalPattern: ['^karin(/.*)?$', '^@karin/'],
  react: true,
  strictExports: {
    files: ['packages/**/*.ts'],
  },
  unicorn: {
    filenameCase: [
      { case: 'camelCase', files: ['packages/tools/**/*.ts'] },
    ],
  },
})
```

## 静态文档站点与真实样板库

本仓库内置了完整的 **VitePress 静态文档站点**，包含数十组 `::: code-group` 修复前后交互对照与全栈多文件真实样板源码嵌入：

```bash
# 本地启动交互式文档站点（含本地全文搜索）
pnpm run docs:dev

# 构建静态站点产物至 docs/.vitepress/dist
pnpm run docs:build
```

- **文档目录（`docs/`）**：
  - 入门指南：[快速开始](./docs/guide/getting-started.md) · [全量配置参数手册](./docs/guide/options.md) · [双排版模式与 Prettier 协同](./docs/guide/prettier.md)
  - 核心规则图鉴：[智能金字塔 Import & Export](./docs/rules/smart-imports.md) · [分段空行与清爽单行守卫](./docs/rules/layout-and-guards.md) · [TypeScript 类型感知](./docs/rules/typescript.md) · [Unicorn 41 条白名单图鉴](./docs/rules/unicorn.md)
  - 框架与多包实战：[Vue 3.5 & SFC 深度实战](./docs/frameworks/vue3.md) · [React 19 & Hooks 深度实战](./docs/frameworks/react.md) · [全栈 Monorepo 分层治理](./docs/frameworks/monorepo.md) · [全栈过检源码样板总览](./docs/showcase/examples.md)
- **真实多文件工程样板（`examples/`）**：
  - [`examples/node-ts`](./examples/node-ts)：Node.js 服务端 4 文件模块样板
  - [`examples/vue3-prettier`](./examples/vue3-prettier)：Vue 3.5 + Composable + Prettier 5 文件任务工作台样板
  - [`examples/react-ts`](./examples/react-ts)：React 19 + Hooks 5 文件成员名录看板样板
  - [`examples/monorepo`](./examples/monorepo)：全栈 Monorepo 分层配置样板
- **端到端测试套件（`tests/`）**：
  - [`tests/factory.test.ts`](./tests/factory.test.ts)：工厂函数模块组合与参数断言
  - [`tests/autofix.test.ts`](./tests/autofix.test.ts)：基于 ESLint Node API 的真实代码检测与 `--fix` 黄金测试
  - [`tests/examples.test.ts`](./tests/examples.test.ts)：对 `examples/` 下全部 Node / React 19 / Vue 3 真实样本执行零错误过检校验

## 配置项速查（`KarinEslintOptions`）

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `ignores` | `string[]` | `[]` | 在内置通用忽略目录基础上追加忽略项 |
| `ignoreRootConfigs` | `boolean` | `false` | 忽略仓库根目录下的配置文件，但保留 `eslint.config.*` 自身受检 |
| `internalPattern` | `string[]` | `['^@/', '^~/']` | 导入/重导出排序中归入 `internal` 分组的包名或路径别名正则 |
| `numericSeparators` | `boolean` | `false` | 是否允许 `30_000` 数字分隔符；默认 `false` 自动去除分隔符 |
| `prettier` | `boolean \| PrettierOptions` | `false` | 开启内置 Prettier 格式化并自动加载 `eslint-config-prettier` 消除冲突 |
| `vue` | `boolean \| VueOptions` | `false` | 开启 Vue 3 单文件组件支持（含 `<script setup lang="ts">` 解析） |
| `react` | `boolean \| ReactOptions` | `false` | 开启 `@eslint-react` 与 `eslint-plugin-react-hooks` |
| `browser` | `boolean \| string[]` | `false` | 全局或针对指定前端子目录注入 `globals.browser` |
| `strictExports` | `boolean \| StrictExportsOptions` | `false` | 禁止 `export default` 与 `export *`（自动豁免 `*.config.*`、`*.d.ts`、`*.vue`） |
| `typescript` | `boolean \| TypeScriptOptions` | `true` | 控制 TS 解析器、`projects`、`allowDefaultProject`、`typeAware` 等 |
| `unicorn` | `boolean \| UnicornOptions` | `true` | 控制 Unicorn 41 条精选白名单、`nodeProtocol` 及 `filenameCase` |
| `maxLines` | `number \| false` | `500` | 单文件最大有效行数（跳过空行与注释），传 `false` 关闭 |
| `complexity` | `number \| false` | `false` | 全局函数圈复杂度上限，传入数字即开启 |
| `statementPadding` | `boolean \| string[]` | `false` | 语句间逻辑分段空行规则，可全局开启或限定子目录列表 |
| `sortObjects` | `boolean \| undefined` | `false` | 是否对普通对象字面量属性名做自然排序 |
| `env` | `NeostandardOptions['env']` | `['node']` | 透传给 `neostandard` 的环境声明 |
| `globals` | `NeostandardOptions['globals']` | `undefined` | 透传给 `neostandard` 的额外全局变量列表 |
| `prefix` | `string` | `'karin'` | 配置块名称前缀（便于在 `@eslint/config-inspector` 中排查） |

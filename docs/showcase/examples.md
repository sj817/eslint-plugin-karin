# 全栈真实过检样板库总览

本栏目收录的样板全部来自仓库 `examples/` 目录下的真实工程文件，覆盖服务端 Node.js、React 19 应用、Vue 3.5 + Prettier 工作台以及全栈多包 Monorepo 四种典型形态

## 四套工程样板索引

| 样板目录 | 工程定位 | 文件数量 | 核心展示能力 | 深度拆解入口 |
| --- | --- | --- | --- | --- |
| `examples/node-ts` | Node.js + TypeScript 服务端 | 5 个（配置 + 4 个源码） | 圈复杂度限制、严格具名导出、三段式导入金字塔、错误类 `#createdAt` 私有字段、单行早退守卫 | [Node.js + TS 工程拆解](/showcase/node-ts) |
| `examples/react-ts` | React 19 + Hooks 前端应用 | 6 个（配置 + 5 个源码） | `@eslint-react` 与 `react-hooks`、防抖自定义 Hook、`AbortController` 竞态取消 + `void`、稳定 `key` 与纯展示组件 | [React 19 应用拆解](/showcase/react-ts) |
| `examples/vue3-prettier` | Vue 3.5 + Prettier 工作台 | 7 个（2 个配置 + 5 个源码） | `<script setup lang="ts">`、编译宏顺序、纯 `computed` 派生过滤、自闭合规范、`/prettier` 零冲突共享配置 | [Vue 3.5 + Prettier 拆解](/showcase/vue3-prettier) |
| `examples/monorepo` | 全栈多包工作区 | 1 个配置原型 | `browser: string[]` 隔离、`internalPattern`、多 `tsconfig.json` `projects`、分目录 `strictExports` 与 `filenameCase`、协议包覆盖块 | [Monorepo 分层治理](/frameworks/monorepo) |

## 自动化测试校验机制

`tests/examples.test.ts` 使用 ESLint 编程接口（`new ESLint({ cwd, overrideConfig, overrideConfigFile: true })`）对三套完整多文件源码样板运行真实静态检查，并断言返回的消息数组为空（**0 错误、0 警告**）：

- `examples/node-ts`：扫描 `src/**/*.ts`（断言至少 4 个文件），启用 `complexity: 10`、`internalPattern: ['^@app/']`、`strictExports: true`
- `examples/react-ts`：扫描 `src/**/*.{ts,tsx}`（断言至少 5 个文件），启用 `browser: true`、`internalPattern: ['^@/']`、`react: true`
- `examples/vue3-prettier`：扫描 `src/**/*.{ts,vue}`（断言至少 5 个文件），启用 `internalPattern: ['^@/']`、`prettier: true`、`vue: true`

> [!NOTE]
> 由于 `examples/` 下的样板目录未安装独立的第三方依赖 `node_modules` 或 `tsconfig.json`，`tests/examples.test.ts` 在运行扫描时设置了 `typescript: { typeAware: false }` 并关闭了 `import-x/no-unresolved`，以确保在无外部依赖环境下依然完整验证全部语法、导入分组、排版、React/Vue/Unicorn 与 Prettier 规则

## 配置原型速览

点击下方标签可快速对比三套完整多文件工程的 `eslint.config.ts`：

::: code-group

<<< @/../examples/node-ts/eslint.config.ts [node-ts/eslint.config.ts]

<<< @/../examples/react-ts/eslint.config.ts [react-ts/eslint.config.ts]

<<< @/../examples/vue3-prettier/eslint.config.ts [vue3-prettier/eslint.config.ts]

<<< @/../examples/monorepo/eslint.config.ts [monorepo/eslint.config.ts]

:::

## 逐文件深度拆解导读

- 服务端工程如何组织导入金字塔、自定义错误类、纯函数守卫与入口调度类：阅读 [Node.js + TS 工程拆解](/showcase/node-ts)
- React 19 如何规范防抖 Hook、竞态请求清理、成员目录面板与状态徽章：阅读 [React 19 应用拆解](/showcase/react-ts)
- Vue 3.5 如何协同 Prettier、编写纯派生 Composable、受控筛选栏与完整视图页：阅读 [Vue 3.5 + Prettier 拆解](/showcase/vue3-prettier)

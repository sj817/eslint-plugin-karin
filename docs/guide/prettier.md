# 双排版模式与 Prettier 协同

`@qwqo/eslint-plugin-karin` 同时支持**原生 `@stylistic` 极速排版模式**与**内置 Prettier 统一折行模式**，并在两种模式下都保持导入/重导出金字塔与单行守卫规则正常工作

## 两种模式深度对比

| 对比维度 | 原生 `@stylistic` 极速模式 | 内置 Prettier 模式 |
| --- | --- | --- |
| 开启方式 | `prettier: false`（默认） | `prettier: true` 或 `prettier: { ... }` |
| 底层引擎 | `neostandard`（`@stylistic`） | `eslint-plugin-prettier` + `prettier` |
| 执行速度 | 极快（单遍 AST 直接校验与修复） | 中等（AST 校验 + Prettier 二次打印） |
| 超长行折行 | 尊重手写换行，仅规范缩进、引号、分号与逗号 | 按 `printWidth: 100` 自动智能折行 |
| 函数名与括号 | Standard 风格（如 `function run ()`） | Prettier 风格（如 `function run()`） |
| Vue 模板与多语言风格 | 由 `eslint-plugin-vue` 控制模板缩进与属性换行 | `.vue` / `.json` / `.md` / `.css` 可共享同一套 Prettier 规则 |
| 智能金字塔与守卫 | 完全生效 | 完全生效，无排版冲突 |
| 推荐适用场景 | Node.js 框架、SDK、CLI、后端服务、性能敏感仓库 | Vue 3 SFC、复杂 React JSX、前端应用、多人协作大仓 |

## 启用内置 Prettier 模式

在 `defineConfig` 中传入 `prettier: true` 即可切换为 Prettier 模式：

```js
// @ts-check
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  browser: true,
  prettier: true,
  vue: true,
})
```

### 内置默认 Prettier 规范

源码 `src/prettier.ts` 中定义的 `DEFAULT_PRETTIER_OPTIONS` 如下：

```ts
{
  arrowParens: 'avoid',           // 单参数箭头函数省略括号
  endOfLine: 'lf',                // 统一 LF 换行符
  printWidth: 100,                // 100 列宽
  semi: false,                    // 无分号
  singleQuote: true,              // 单引号
  tabWidth: 2,                    // 2 空格缩进
  trailingComma: 'all',           // 多行结构保留尾逗号
  vueIndentScriptAndStyle: false, // .vue 顶层 script / style 不额外缩进
}
```

### 覆盖 Prettier 选项或范围

当你需要修改列宽、限定文件范围或读取仓库已有的 `.prettierrc` 文件时，可以传入 `PrettierOptions` 对象：

::: code-group

```js [自定义格式选项]
// @ts-check
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  prettier: {
    files: ['apps/web/**/*.{ts,tsx,vue}'],
    options: {
      printWidth: 120,
      semi: true,
    },
  },
  vue: true,
})
```

```js [沿用项目本地 .prettierrc]
// @ts-check
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  prettier: {
    usePrettierrc: true,
  },
})
```

:::

::: tip 关于 `usePrettierrc`
`usePrettierrc` 默认为 `false`，以确保 ESLint 内置 Prettier 始终以 `DEFAULT_PRETTIER_OPTIONS`（合并 `prettier.options`）作为单一事实来源，避免不同机器上遗留的 `.prettierrc` 造成团队格式漂移
:::

## 使用 `./prettier` 子路径导出共享配置

如果仓库还需要用 Prettier CLI 或编辑器插件格式化 `.json`、`.md`、`.css`、`.yaml`、`.html` 等非 JS/TS 文件，可以直接使用轻量级子路径导出 `@qwqo/eslint-plugin-karin/prettier`。该子路径**不包含任何 ESLint 运行时依赖**，加载速度极快

::: code-group

```js [prettier.config.mjs（直接复用）]
export { default } from '@qwqo/eslint-plugin-karin/prettier'
```

```js [prettier.config.mjs（局部微调）]
import { definePrettierConfig } from '@qwqo/eslint-plugin-karin/prettier'

export default definePrettierConfig({
  printWidth: 120,
})
```

:::

`definePrettierConfig(overrides)` 会将传入的 `overrides` 浅合并到 `DEFAULT_PRETTIER_OPTIONS` 上并返回最终的 Prettier 配置对象

## 防冲突原理

开启 `prettier: true` 时，`createPrettierConfig` 会在配置链的**最末尾**（仅在用户自定义 `userConfigs` 之前）自动追加两个配置块：

1. **`${prefix}/prettier-compat`**：挂载 `eslint-config-prettier`，将所有与 Prettier 排版行为冲突的 `@stylistic/*` 与 `vue/*` 格式规则（如空格、缩进、引号、换行、尾逗号等）自动置为 `'off'`
2. **`${prefix}/prettier`**：挂载 `eslint-plugin-prettier` 插件并启用 `'prettier/prettier': ['error', ruleOptions, { usePrettierrc }]`，默认作用于 `JS_TS_FILES`；当同时启用 `vue` 时自动包含 `VUE_FILES`

正因为 `eslint-config-prettier` 位于 `base`、`vue`、`react` 等所有规则块之后，它能够精准关掉冲突的排版规则，同时完整保留非排版类的逻辑规则、TypeScript 类型规则、`smart-imports`、`smart-exports` 与 `concise-guard`

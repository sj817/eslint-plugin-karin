# 单引号风格 `@stylistic/quotes`

| 规则 ID | 来源插件 | 默认级别 | 自动修复 | 关联配置项 |
| --- | --- | --- | --- | --- |
| `@stylistic/quotes` | `neostandard`（`@stylistic`） | `error` | 是 | `prettier` |

## 规则说明

基线规则继承自 `neostandard`，统一要求字符串字面量使用单引号 `'...'`，减少引号风格混用带来的视觉噪声

同时保留两项实用豁免：

- **允许转义规避**：当字符串内部包含单引号时，允许直接使用双引号包裹（如 `"it's fine"`），避免繁琐的 `\'` 转义
- **允许模板字符串**：反引号 `` `...` `` 可正常用于插值或多行文本，不会被强制改为单引号

当启用 `prettier: true` 时，配置工厂会自动加载 `eslint-config-prettier` 关闭 `@stylistic/quotes`，并交由内置 Prettier 默认的 `singleQuote: true` 接管格式化，避免两套检查器产生冲突

## 正反例对比

::: code-group

```ts [❌ 违规]
const greeting = "hello"
const name = "karin"
```

```ts [✅ 规范 / --fix 后]
const greeting = 'hello'
const name = 'karin'
const message = "it's fine"
const tpl = `hello, ${name}`
```

:::

## 自定义与覆写

启用内置 Prettier 时，可在 `prettier.options` 中统一调整引号风格：

```js
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  prettier: {
    options: {
      singleQuote: false,
    },
  },
})
```

未启用 Prettier 时，可在配置数组末尾追加规则覆写块：

```js
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default [
  ...defineConfig(),
  {
    rules: {
      '@stylistic/quotes': ['error', 'double', { avoidEscape: true, allowTemplateLiterals: 'avoidEscape' }],
    },
  },
]
```

# 无分号风格 `@stylistic/semi`

| 规则 ID | 来源插件 | 默认级别 | 自动修复 | 关联配置项 |
| --- | --- | --- | --- | --- |
| `@stylistic/semi` | `neostandard`（`@stylistic`） | `error` | 是 | `prettier` |

## 规则说明

基线规则继承自 `neostandard`，采用无分号风格（`never`），去掉行尾冗余分号以保持代码清爽，并与内置 Prettier 的 `semi: false` 默认值完全一致

在 JavaScript 的自动分号插入（ASI）机制下，若某一行以 `(`、`[`、`` ` ``、`/`、`+` 或 `-` 开头，则有可能与上一行意外合并解析，此时前置分号是安全的防御写法，规则会保留必要的边界分号而非盲目删除

启用 `prettier: true` 时，`eslint-config-prettier` 会自动关闭 `@stylistic/semi`，由 Prettier 接管无分号排版与 ASI 边界分号保护

## 正反例对比

::: code-group

```ts [❌ 违规]
const count = 1;
const title = 'karin';
console.log(count, title);
```

```ts [✅ 规范 / --fix 后]
const count = 1
const title = 'karin'
console.log(count, title)

// ASI 边界安全：以 [ 或 ( 开头的独立语句保留前置分号
;[1, 2, 3].forEach(item => console.log(item))
```

:::

## 自定义与覆写

启用内置 Prettier 时，可在 `prettier.options` 中切换为有分号风格：

```js
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  prettier: {
    options: {
      semi: true,
    },
  },
})
```

未启用 Prettier 时，可通过追加规则覆写块切换为 `always` 或关闭检查：

```js
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default [
  ...defineConfig(),
  {
    rules: {
      '@stylistic/semi': ['error', 'always'],
    },
  },
]
```

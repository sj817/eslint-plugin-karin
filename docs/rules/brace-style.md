# 大括号换行风格 `@stylistic/brace-style`

| 规则 ID | 来源插件 | 默认级别 | 自动修复 | 关联配置项 |
| --- | --- | --- | --- | --- |
| `@stylistic/brace-style` | `@stylistic`（`karin/layout`） | `error` | 是 | `prettier` |

## 规则说明

在 `karin/layout` 配置块中，该规则被配置为 `['error', '1tbs', { allowSingleLine: false }]`：

- **`1tbs`（One True Brace Style）**：左大括号 `{` 必须紧跟在控制语句或声明行尾，`else`、`catch`、`finally` 与前一个右大括号 `}` 写在同一行
- **`allowSingleLine: false`**：禁止将包含大括号的代码块压缩到同一行（如 `if (ok) { doWork() }`），防止单行块隐藏多步逻辑

对于无 `else` 且只有单条 `return`、`continue` 或 `break` 的简单守卫，应去掉大括号交由 `@qwqo/karin/concise-guard` 收拢为 `if (!ready) return`；需要大括号的分支则统一展开为多行块

启用 `prettier: true` 时，`eslint-config-prettier` 会自动关闭 `@stylistic/brace-style`，由 Prettier 接管大括号排版

## 正反例对比

::: code-group

```ts [❌ 违规]
if (ready) { run() }

if (ok)
{
  handleSuccess()
}
else
{
  handleError()
}
```

```ts [✅ 规范 / --fix 后]
if (ready) {
  run()
}

if (ok) {
  handleSuccess()
} else {
  handleError()
}
```

:::

## 自定义与覆写

可在配置数组末尾追加规则覆写块，切换为允许单行块或 `stroustrup` 等其他大括号风格：

```js
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default [
  ...defineConfig(),
  {
    rules: {
      '@stylistic/brace-style': ['error', '1tbs', { allowSingleLine: true }],
    },
  },
]
```

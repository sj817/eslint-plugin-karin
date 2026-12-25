# 语句分段空行 `@stylistic/padding-line-between-statements`

| 规则 ID | 来源插件 | 默认级别 | 自动修复 | 关联配置项 |
| --- | --- | --- | --- | --- |
| `@stylistic/padding-line-between-statements` | `@stylistic`（`karin/statement-padding`） | `error` | 是 | `statementPadding` |

## 规则说明

在 `karin/statement-padding` 配置块中，默认全局开启 7 条逻辑分段空行规则，用于在变量声明、控制流与多行块之间建立统一的视觉呼吸感，同时允许同类紧凑语句紧邻排列：

| `blankLine` | `prev` | `next` | 说明 |
| --- | --- | --- | --- |
| `always` | `['const', 'let', 'var']` | `'*'` | 变量声明块结束后的其他语句前必须空行 |
| `always` | `'*'` | `['if', 'for', 'while', 'do', 'switch', 'try', 'return', 'throw']` | 控制流与退出语句前必须空行 |
| `always` | `['if', 'for', 'while', 'do', 'switch', 'try']` | `'*'` | 控制流语句结束后的其他语句前必须空行 |
| `any` | `['const', 'let', 'var']` | `['const', 'let', 'var']` | 连续变量声明之间允许紧邻或按需分段 |
| `any` | `'if'` | `'if'` | 连续 `if` 语句（尤其是单行守卫）允许紧邻排列 |
| `always` | `'multiline-block-like'` | `'*'` | 多行块级语句之后必须空行 |
| `always` | `'*'` | `'multiline-block-like'` | 多行块级语句之前必须空行 |

由于规则按声明顺序生效，后面的 `any` 条目会覆盖前面的 `always` 条目，因此连续变量声明和连续单行守卫 `if` 不会被强行拆散

## 正反例对比

::: code-group

```ts [❌ 违规]
function process(items: string[]) {
  const count = items.length
  if (count === 0) return
  if (count > 100) return
  const result = items.slice(0, 10)
  return result
}
```

```ts [✅ 规范 / --fix 后]
function process(items: string[]) {
  const count = items.length

  if (count === 0) return
  if (count > 100) return

  const result = items.slice(0, 10)

  return result
}
```

:::

## 自定义与覆写

通过 `defineConfig` 的 `statementPadding` 选项可全局关闭，或限制为仅在指定目录生效：

```js
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  // 全局关闭分段空行检查
  statementPadding: false,
})
```

```js
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  // 仅对 src 目录启用分段空行检查
  statementPadding: ['src/**/*.{ts,tsx}'],
})
```

如需增减单条空行规则，可在配置数组末尾追加覆写块重新声明 `@stylistic/padding-line-between-statements`

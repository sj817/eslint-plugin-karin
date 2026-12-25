# 清爽单行守卫 `@qwqo/karin/concise-guard`

| 规则 ID | 来源插件 | 默认级别 | 自动修复 | 关联配置项 |
| --- | --- | --- | --- | --- |
| `@qwqo/karin/concise-guard` | `@qwqo/eslint-plugin-karin`（内置） | `error` | 部分支持（收拢守卫可修复，同行多语句需手动拆分） | `conciseGuards` |

## 规则说明

该规则是 `@qwqo/eslint-plugin-karin` 内置的布局守卫规则，由两项核心约束组成：

- **简单提前退出守卫收拢**：当 `if` 语句没有 `else` 分支、不在 `else if` 链中、语句块内仅包含唯一一条 `return`、`continue` 或 `break` 语句，且内部不含注释、条件与跳出语句均为单行时，若收拢后的总长度（含缩进）不超过 `maxLength`（默认 `80`），规则会报错并自动修复为单行 `if (...) return / continue / break`
- **禁止同行并列多语句**：在 `Program`、`BlockStatement`、`StaticBlock` 与 `SwitchCase` 内，如果相邻两条非空语句落在同一行，规则会直接报错要求拆分为独立行

与 `curly`（`multi-line` + `consistent`）协同工作时，既能保持前置校验紧凑易读，又能杜绝同行堆砌语句导致的可读性与调试隐患

## 正反例对比

::: code-group

```ts [❌ 违规]
function handle(ready: boolean, items: string[]) {
  if (!ready) {
    return
  }

  for (const item of items) {
    if (!item) {
      continue
    }

    const a = 1; const b = 2
    console.log(item, a, b)
  }
}
```

```ts [✅ 规范 / --fix 后]
function handle(ready: boolean, items: string[]) {
  if (!ready) return

  for (const item of items) {
    if (!item) continue

    const a = 1
    const b = 2
    console.log(item, a, b)
  }
}
```

:::

以下场景会被安全豁免，不会被强制收拢：

- 守卫块内部包含注释
- 包含 `else` 或属于 `else if` 链的一部分
- 收拢后的总字符宽度（含前导缩进）超过 `maxLength`
- 条件表达式或内部跳出语句本身为多行

## 自定义与覆写

通过 `defineConfig` 的 `conciseGuards` 选项可调整最大行宽或关闭自动收拢（仍保留禁止同行多语句检查）：

```js
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  // 放宽单行守卫宽度阈值至 100 字符
  conciseGuards: { maxLength: 100 },
})
```

```js
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  // 仅关闭单行收拢，仍禁止同一行书写多条并列语句
  conciseGuards: false,
})
```

如需完全关闭该规则，可在配置数组末尾追加规则覆写块：

```js
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default [
  ...defineConfig(),
  {
    rules: {
      '@qwqo/karin/concise-guard': 'off',
    },
  },
]
```

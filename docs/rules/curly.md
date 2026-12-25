# 控制流大括号规范 `curly`

| 规则 ID | 来源插件 | 默认级别 | 自动修复 | 关联配置项 |
| --- | --- | --- | --- | --- |
| `curly` | ESLint 核心（`karin/retained-rules`） | `error` | 是 | `conciseGuards` |

## 规则说明

在 `karin/retained-rules` 配置块中，该规则被配置为 `['error', 'multi-line', 'consistent']`：

- **`multi-line`**：单行控制语句允许省略大括号（例如 `if (!ready) return`），而跨越多行的分支体必须使用 `{ ... }` 包裹，杜绝悬垂缩进误判
- **`consistent`**：同一组 `if / else if / else` 链条中，只要任意分支使用了大括号，其余所有分支也必须统一使用大括号，避免视觉与结构不对称

该规则与 `@qwqo/karin/concise-guard` 紧密配合：简单的无 `else` 提前退出守卫会被收拢为无大括号单行语句，而多行或含 `else` 的复杂分支则保持清晰的大括号包裹

## 正反例对比

::: code-group

```ts [❌ 违规]
if (!ready)
  return

if (ok) {
  run()
} else
  fallback()
```

```ts [✅ 规范 / --fix 后]
if (!ready) {
  return
}

if (ok) {
  run()
} else {
  fallback()
}
```

:::

结合 `@qwqo/karin/concise-guard` 时，无 `else` 的简单提前退出也可直接书写为紧凑单行形式：

```ts
if (!ready) return
```

## 自定义与覆写

可在配置数组末尾追加规则覆写块，例如改为所有控制流强制包裹大括号（若同时修改，建议同步关闭 `conciseGuards` 的自动收拢以免两规则冲突）：

```js
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default [
  ...defineConfig({ conciseGuards: false }),
  {
    rules: {
      curly: ['error', 'all'],
    },
  },
]
```

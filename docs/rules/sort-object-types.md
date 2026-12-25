# 对象类型成员自然排序 perfectionist/sort-object-types

| 属性 | 说明 |
| :--- | :--- |
| 规则 ID | `perfectionist/sort-object-types` |
| 来源插件 | `eslint-plugin-perfectionist`（`recommended-natural`） |
| 默认级别 | `error` |
| 自动修复 | 支持 |
| 关联配置项 | `vue` |

## 规则说明

`perfectionist/sort-object-types` 强制 TypeScript 对象类型字面量（如 `type Options = { ... }`、函数参数或返回值中的内联对象类型）的成员按自然字母序排列，与 [`perfectionist/sort-interfaces`](/rules/sort-interfaces) 保持一致的阅读与检索体验

该规则由 `src/configs/perfectionist.ts` 默认在 `JS_TS_FILES`（启用 `vue` 时含 `VUE_FILES`）上开启。它只作用于**类型位置**，不会影响运行时对象字面量（后者由默认关闭的 [`perfectionist/sort-objects`](/rules/sort-objects) 控制）

## 正反例对比

::: code-group

```ts [❌ 修复前]
export type RequestPayload = {
  timeout: number
  headers: Record<string, string>
  body?: unknown
  method: 'GET' | 'POST'
}
```

```ts [✅ eslint --fix 后]
export type RequestPayload = {
  body?: unknown
  headers: Record<string, string>
  method: 'GET' | 'POST'
  timeout: number
}
```

:::

## 自定义与覆写

可在 flat config 末尾调整分组策略，或按需降低为 `warn` / `off`：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig().concat({
  rules: {
    'perfectionist/sort-object-types': [
      'error',
      {
        order: 'asc',
        partitionByComment: true,
        type: 'natural',
      },
    ],
  },
})
```

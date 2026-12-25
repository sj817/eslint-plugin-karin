# 禁止不安全的可选链使用 no-unsafe-optional-chaining

| 项目 | 值 |
| --- | --- |
| 规则 ID | `no-unsafe-optional-chaining` |
| 来源 | ESLint 核心规则 |
| 默认级别 | `error` |
| 自动修复 | 否 |
| 关联配置项 | 内置启用（`{ disallowArithmeticOperators: false }`） |

## 规则说明

可选链 `?.` 的求值结果可能是 `undefined`。`no-unsafe-optional-chaining` 用于禁止在**不允许 `undefined` 的上下文**中直接使用可选链表达式，包括解构赋值、函数调用、成员访问、`new` 构造、展开运算符（部分场景）与 `for...of` 遍历等位置，避免运行时抛出 `TypeError: Cannot destructure property ... of 'undefined'`

在 `src/configs/base.ts` 的 `${prefix}/retained-rules` 中，该规则以 `error` 级别启用并设置了 `disallowArithmeticOperators: false`，在严防解构/调用/成员访问崩溃的同时，避免对可选数值参与的算术表达式过度报警

## 正反例对比

::: code-group

```ts [❌ 违规写法]
// 当 user 为 null 或 undefined 时，解构直接抛 TypeError
const { name } = user?.profile

// 当 service?.init 为 undefined 时，调用直接抛 TypeError
;(service?.init)()

// 当 config?.rules 为 undefined 时，成员访问直接抛 TypeError
const first = config?.rules[0]

// 当 response?.items 为 undefined 时，for...of 直接抛 TypeError
for (const item of response?.items) {
  console.log(item)
}
```

```ts [✅ 推荐写法]
const { name } = user?.profile ?? {}

service?.init?.()

const first = config?.rules?.[0]

for (const item of response?.items ?? []) {
  console.log(item)
}
```

:::

## 自定义与覆写

如需连带禁止将可选链结果直接用于算术运算（如 `obj?.count + 1`），可在追加配置块中将 `disallowArithmeticOperators` 设为 `true`：

::: code-group

```ts [同时禁止用于算术运算]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig(
  {},
  {
    rules: {
      'no-unsafe-optional-chaining': ['error', { disallowArithmeticOperators: true }],
    },
  },
)
```

```ts [局部关闭]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig(
  {},
  {
    files: ['src/legacy/**/*.ts'],
    rules: {
      'no-unsafe-optional-chaining': 'off',
    },
  },
)
```

:::

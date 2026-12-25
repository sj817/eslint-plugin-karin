# 禁止恒定求值的二元表达式 no-constant-binary-expression

| 项目 | 值 |
| --- | --- |
| 规则 ID | `no-constant-binary-expression` |
| 来源 | ESLint 核心规则 |
| 默认级别 | `error` |
| 自动修复 | 否 |
| 关联配置项 | 内置启用（`{ checkRelationalComparisons: false }`） |

## 规则说明

`no-constant-binary-expression` 用于拦截因运算符优先级混淆、逻辑短路误用或对象字面量比较而导致结果永远固定的二元表达式，例如 `!a === b`、`[] || fallback` 或 `new Set() === null`

在 `src/configs/base.ts` 的 `${prefix}/retained-rules` 中，该规则以 `error` 级别启用并显式设置了 `checkRelationalComparisons: false`。这样可以精准拦截恒真的逻辑与相等性错误，同时避免对边界守卫、泛型约束或特定数值关系比较产生误报

## 正反例对比

::: code-group

```ts [❌ 违规写法]
// 运算符优先级错误：实际等价于 (!status) === 'ready'
const isNotReady = !status === 'ready'

// 空数组在布尔上下文中永远为真，fallback 永远不会生效
const list = items.filter(Boolean) || fallback

// 对象字面量每次创建新引用，比较结果永远为 false
const isEmpty = result === {}
```

```ts [✅ 推荐写法]
const isNotReady = status !== 'ready'

const filtered = items.filter(Boolean)
const list = filtered.length > 0 ? filtered : fallback

const isEmpty = Object.keys(result).length === 0
```

:::

## 自定义与覆写

如需在项目中同时检测关系运算符（如 `<`、`<=`、`>`、`>=`）的恒定比较，可在追加配置块中将 `checkRelationalComparisons` 设为 `true`：

::: code-group

```ts [开启关系比较检查]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig(
  {},
  {
    rules: {
      'no-constant-binary-expression': ['error', { checkRelationalComparisons: true }],
    },
  },
)
```

```ts [局部关闭]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig(
  {},
  {
    files: ['tests/edge-cases/**/*.ts'],
    rules: {
      'no-constant-binary-expression': 'off',
    },
  },
)
```

:::

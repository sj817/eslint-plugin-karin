# 禁止将 void 用作值表达式 no-void

| 项目 | 值 |
| --- | --- |
| 规则 ID | `no-void` |
| 来源 | ESLint 核心规则 |
| 默认级别 | `error` |
| 自动修复 | 否 |
| 关联配置项 | 内置启用（`{ allowAsStatement: true }`） |

## 规则说明

`no-void` 禁止把 `void` 运算符当作值表达式使用（例如 `void 0` 或 `const result = void fn()`）。在现代 JavaScript 与 TypeScript 中，`undefined` 已经是不可重写的全局属性，直接写 `undefined` 比 `void 0` 更清晰直观

在 `src/configs/base.ts` 的 `${prefix}/retained-rules` 中，该规则以 `error` 级别启用并显式设置了 `allowAsStatement: true`。这一配置与 TypeScript 规则 `@typescript-eslint/no-floating-promises` 形成最佳实践配合：当你明确需要“发起异步任务但不需要等待结果”时，可以写为独立的语句 `void asyncTask()`，向静态检查与后续维护者清晰表达意图

## 正反例对比

::: code-group

```ts [❌ 违规写法]
// 禁止用 void 0 充当 undefined
const empty = void 0

// 禁止把 void 当作赋值或返回表达式
const status = void syncAnalytics()

function reset () {
  return void clearCache()
}
```

```ts [✅ 推荐写法]
const empty = undefined

// 允许：作为独立语句使用 void，配合 no-floating-promises 显式忽略 Promise
void syncAnalytics()

function reset () {
  clearCache()
}
```

:::

## 自定义与覆写

如果团队希望彻底禁止所有 `void`（包括作为语句的 `void asyncTask()`），可在追加配置块中将 `allowAsStatement` 设为 `false`，或按需局部关闭：

::: code-group

```ts [彻底禁止 void]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig(
  {},
  {
    rules: {
      'no-void': ['error', { allowAsStatement: false }],
    },
  },
)
```

```ts [局部关闭]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig(
  {},
  {
    files: ['src/polyfills/**/*.ts'],
    rules: {
      'no-void': 'off',
    },
  },
)
```

:::

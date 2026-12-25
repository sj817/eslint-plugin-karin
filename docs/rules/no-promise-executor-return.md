# 禁止 Promise 执行器返回值 no-promise-executor-return

| 项目 | 值 |
| --- | --- |
| 规则 ID | `no-promise-executor-return` |
| 来源 | ESLint 核心规则 |
| 默认级别 | `error` |
| 自动修复 | 否 |
| 关联配置项 | 内置启用（`{ allowVoid: false }`） |

## 规则说明

`no-promise-executor-return` 禁止在 `new Promise((resolve, reject) => { ... })` 的执行器函数中通过 `return <value>` 或箭头函数隐式返回值。JavaScript 会静默忽略 Promise 执行器的返回值，这种写法既不会触发 `resolve`，也容易让开发者误以为“返回了结果就完成了 Promise”，从而引发悬空 Promise 或静默 Bug

在 `src/configs/base.ts` 的 `${prefix}/retained-rules` 中，该规则以 `error` 级别启用并显式设置了 `allowVoid: false`，同时阻止 `return resolve(value)`、`return void task()` 与单表达式箭头函数隐式返回。需要提前退出执行器时，只需先调用 `resolve()` / `reject()`，再使用无值的裸 `return`

## 正反例对比

::: code-group

```ts [❌ 违规写法]
// 返回值会被 Promise 构造函数静默丢弃
const task = new Promise((resolve) => {
  return resolve(42)
})

// 箭头函数隐式返回 setTimeout 的定时器 ID
const delayed = new Promise((resolve) => setTimeout(resolve, 100))

// allowVoid: false 同样禁止 return void 表达式
const ignored = new Promise((resolve) => {
  return void resolve(undefined)
})
```

```ts [✅ 推荐写法]
const task = new Promise((resolve) => {
  resolve(42)
})

const delayed = new Promise<void>((resolve) => {
  setTimeout(resolve, 100)
})

// 需要提前退出时，使用无值的裸 return
const conditional = new Promise<string>((resolve) => {
  if (!isReady) {
    resolve('skipped')
    return
  }

  resolve('done')
})
```

:::

## 自定义与覆写

如果团队希望允许 `return void expr` 作为单行提前退出的写法，可在追加配置块中将 `allowVoid` 设为 `true`：

::: code-group

```ts [允许 return void]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig(
  {},
  {
    rules: {
      'no-promise-executor-return': ['error', { allowVoid: true }],
    },
  },
)
```

```ts [局部关闭]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig(
  {},
  {
    files: ['src/legacy/promises.ts'],
    rules: {
      'no-promise-executor-return': 'off',
    },
  },
)
```

:::

# 函数括号前空格 `@stylistic/space-before-function-paren`

| 规则 ID | 来源插件 | 默认级别 | 自动修复 | 关联配置项 |
| --- | --- | --- | --- | --- |
| `@stylistic/space-before-function-paren` | `neostandard`（`@stylistic`） | `error` | 是 | `prettier` |

## 规则说明

基线规则继承自 `neostandard`，统一规范函数声明、函数表达式、类方法与异步箭头函数在参数列表左括号 `(` 前的空格风格：

- **具名函数与异步箭头函数**：按 `neostandard`（StandardJS）约定要求在 `(` 前保留一个空格（如 `function foo () {}`、`async () => {}`）
- **匿名函数表达式**：在 `function` 关键字与 `(` 之间保留一个空格（如 `function () {}`）

启用 `prettier: true` 时，`eslint-config-prettier` 会自动关闭 `@stylistic/space-before-function-paren`，交由 Prettier 的紧凑风格（具名函数与类方法括号前不加空格）接管

## 正反例对比

::: code-group

```ts [❌ 违规]
function greet(name: string) {
  return `hello, ${name}`
}

const handler = function() {
  return greet('karin')
}
```

```ts [✅ 规范 / --fix 后]
function greet (name: string) {
  return `hello, ${name}`
}

const handler = function () {
  return greet('karin')
}
```

:::

## 自定义与覆写

如希望在未启用 Prettier 时也让具名函数与类方法不加前置空格，可在配置数组末尾追加规则覆写块：

```js
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default [
  ...defineConfig(),
  {
    rules: {
      '@stylistic/space-before-function-paren': [
        'error',
        {
          anonymous: 'always',
          asyncArrow: 'always',
          named: 'never',
        },
      ],
    },
  },
]
```

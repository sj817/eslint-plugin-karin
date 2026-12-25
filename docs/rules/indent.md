# 两空格缩进 `@stylistic/indent`

| 规则 ID | 来源插件 | 默认级别 | 自动修复 | 关联配置项 |
| --- | --- | --- | --- | --- |
| `@stylistic/indent` | `neostandard`（`@stylistic`） | `error` | 是 | `prettier` |

## 规则说明

基线规则继承自 `neostandard`，统一使用 2 个空格作为缩进单位，并禁用制表符混用，与内置 Prettier 默认的 `tabWidth: 2` 保持一致

相比 4 空格缩进，2 空格在多层嵌套、对象配置与 TypeScript 泛型声明中能显著减少横向滚动，提高小屏与分屏对比时的可读性

启用 `prettier: true` 时，`eslint-config-prettier` 会自动关闭 `@stylistic/indent`，由 Prettier 接管全部缩进计算

## 正反例对比

::: code-group

```ts [❌ 违规]
function add(a: number, b: number) {
    return a + b
}
```

```ts [✅ 规范 / --fix 后]
function add(a: number, b: number) {
  return a + b
}
```

:::

## 自定义与覆写

启用内置 Prettier 时，可在 `prettier.options` 中修改缩进宽度：

```js
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  prettier: {
    options: {
      tabWidth: 4,
    },
  },
})
```

未启用 Prettier 时，可在配置数组末尾追加规则覆写块：

```js
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default [
  ...defineConfig(),
  {
    rules: {
      '@stylistic/indent': ['error', 4],
    },
  },
]
```

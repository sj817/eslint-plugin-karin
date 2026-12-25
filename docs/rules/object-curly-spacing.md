# 对象花括号空格 `@stylistic/object-curly-spacing`

| 规则 ID | 来源插件 | 默认级别 | 自动修复 | 关联配置项 |
| --- | --- | --- | --- | --- |
| `@stylistic/object-curly-spacing` | `neostandard`（`@stylistic`） | `error` | 是 | `prettier` |

## 规则说明

基线规则继承自 `neostandard`，要求对象字面量、解构赋值以及具名导入导出的花括号 `{ ... }` 内侧保留单个空格（`always`）

统一内侧留白能将键名、导入符号与花括号边界视觉分离，提升阅读密度，并与 Prettier 默认行为保持一致

启用 `prettier: true` 时，`eslint-config-prettier` 会自动关闭 `@stylistic/object-curly-spacing`，交由 Prettier 接管括号内侧空格

## 正反例对比

::: code-group

```ts [❌ 违规]
import {defineConfig} from '@qwqo/eslint-plugin-karin'

const user = {name: 'karin', role: 'admin'}
const {name} = user
```

```ts [✅ 规范 / --fix 后]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

const user = { name: 'karin', role: 'admin' }
const { name } = user
```

:::

## 自定义与覆写

启用内置 Prettier 时，可在 `prettier.options` 中设置 `bracketSpacing: false`：

```js
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  prettier: {
    options: {
      bracketSpacing: false,
    },
  },
})
```

未启用 Prettier 时，可在配置数组末尾追加规则覆写块切换为 `never`：

```js
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default [
  ...defineConfig(),
  {
    rules: {
      '@stylistic/object-curly-spacing': ['error', 'never'],
    },
  },
]
```

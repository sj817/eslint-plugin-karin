# 多行尾随逗号 `@stylistic/comma-dangle`

| 规则 ID | 来源插件 | 默认级别 | 自动修复 | 关联配置项 |
| --- | --- | --- | --- | --- |
| `@stylistic/comma-dangle` | `@stylistic`（`karin/retained-rules`） | `error` | 是 | `prettier` |

## 规则说明

在 `karin/retained-rules` 配置块中，该规则被显式设为 `['error', 'always-multiline']`：

- **多行结构强制尾随逗号**：对象、数组、参数列表、导入导出列表只要跨行换行，最后一项必须保留尾随逗号
- **单行结构禁止尾随逗号**：书写在同一行的列表不允许出现多余逗号

这一约定能够让 Git diff 在新增或调整最后一行成员时只产生单行变更，减少无意义的合并冲突

需要留意的是，内置 Prettier 默认配置为 `trailingComma: 'all'`，启用 `prettier: true` 后 `eslint-config-prettier` 会关闭 `@stylistic/comma-dangle`，统一由 Prettier 接管尾随逗号格式

## 正反例对比

::: code-group

```ts [❌ 违规]
const config = {
  host: 'localhost',
  port: 8080
}

const list = [1, 2, 3,]
```

```ts [✅ 规范 / --fix 后]
const config = {
  host: 'localhost',
  port: 8080,
}

const list = [1, 2, 3]
```

:::

## 自定义与覆写

启用内置 Prettier 时，可在 `prettier.options` 中调整 `trailingComma` 选项：

```js
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  prettier: {
    options: {
      trailingComma: 'es5',
    },
  },
})
```

未启用 Prettier 时，可通过追加规则覆写块调整策略（例如改为 `never`）：

```js
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default [
  ...defineConfig(),
  {
    rules: {
      '@stylistic/comma-dangle': ['error', 'never'],
    },
  },
]
```

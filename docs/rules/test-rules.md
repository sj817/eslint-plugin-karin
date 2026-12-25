# 测试文件专项治理 `@vitest/eslint-plugin`

| 规则 ID | 来源插件 | 默认级别 | 自动修复 | 关联配置项 |
| --- | --- | --- | --- | --- |
| `vitest/*` | `@vitest/eslint-plugin` | `error` / `warn` | 否 | `test` |

## 规则说明

默认作用于全部 `**/*.{test,spec}.*` 与 `**/__tests__/**` 测试文件，提供两项工程护栏：

- **防 CI 假绿**：拦截误提交的 `it.only` / `describe.only`（`vitest/no-focused-tests`）、重复测试标题（`vitest/no-identical-title`）与 `it.skip` 警告（`vitest/no-disabled-tests`）
- **智能减噪**：自动对测试文件关闭 `max-lines` 与 `complexity`，避免长测试套件产生无意义告警

## 正反例对比

::: code-group

```ts [❌ 违规：遗留 .only 导致 CI 跳过其余测试]
import { describe, it } from 'vitest'

describe('math', () => {
  it.only('adds numbers', () => {})
})
```

```ts [✅ 规范：完整执行所有用例]
import { describe, it } from 'vitest'

describe('math', () => {
  it('adds numbers', () => {})
})
```

:::

## 自定义与覆写

```js
// eslint.config.mjs
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  test: {
    overrides: {
      'vitest/no-disabled-tests': 'off',
    },
  },
})
```

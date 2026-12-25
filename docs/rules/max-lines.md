# 限制单文件最大行数 max-lines

| 项目 | 值 |
| --- | --- |
| 规则 ID | `max-lines` |
| 来源 | ESLint 核心规则 |
| 默认级别 | `warn` |
| 自动修复 | 否 |
| 关联配置项 | `maxLines`（默认 `500`，`skipBlankLines: true`、`skipComments: true`） |

## 规则说明

`max-lines` 用于控制单个源码文件的有效代码行数，防止模块在持续迭代中膨胀为难以阅读、评审与测试的“上帝文件”

在 `src/configs/base.ts` 的 `${prefix}/retained-rules` 配置块中，该规则默认以 `warn` 级别启用，并配置了 `skipBlankLines: true` 与 `skipComments: true`，只统计真实代码行，避免团队为了压低行数而删减文档注释或破坏逻辑分段留白

采用 `warn` 而非 `error` 的原因在于文件行数属于工程健康度信号而非运行时缺陷，默认温和预警既能在 CI 或编辑器中及时提醒拆分模块，也不会在紧急修复或迁移遗留代码时强行阻断提交

## 正反例对比

::: code-group

```ts [❌ 违规写法]
// 假设 maxLines: 500，单文件有效代码超过 500 行会触发警告
export function handleUserWorkflow () {
  // ... 大量路由参数校验、业务编排、数据库读写、日志与通知逻辑堆叠在同一文件
}

export function handleOrderWorkflow () {
  // ... 超过 500 行有效代码，继续向本文件追加逻辑会加剧维护成本
}
```

```ts [✅ 推荐写法]
// 按职责拆分为高内聚的子模块，每个文件保持在 500 行以内
import { handleOrderWorkflow } from './order-workflow'
import { handleUserWorkflow } from './user-workflow'

export { handleOrderWorkflow, handleUserWorkflow }
```

:::

## 自定义与覆写

通过顶层选项 `maxLines` 调整全局有效代码行数上限，或传入 `false` 直接关闭：

::: code-group

```ts [调整上限]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  maxLines: 300,
})
```

```ts [全局关闭]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  maxLines: false,
})
```

```ts [针对生成文件或测试文件放宽]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig(
  {
    maxLines: 500,
  },
  {
    files: ['src/generated/**/*.ts', '**/*.test.ts'],
    rules: {
      'max-lines': 'off',
    },
  },
)
```

:::

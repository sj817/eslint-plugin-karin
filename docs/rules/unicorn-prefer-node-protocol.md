# `unicorn/prefer-node-protocol`

强制所有 Node.js 内置模块在导入与导出时使用 `node:` 协议前缀，避免与同名 npm 包产生歧义，并保持在 Node.js、Deno 与 Bun 等现代运行时中的一致解析行为

| 属性 | 值 |
| :--- | :--- |
| 默认级别 | `error` |
| 自动修复 | 支持（`eslint --fix` 自动补齐 `node:` 前缀） |
| 所属配置块 | `karin/unicorn` |
| 开关选项 | `unicorn.nodeProtocol`（默认 `true`） |

## 规则说明

从 Node.js 14.18 / 16 起，内置模块支持通过 `node:` 协议显式声明。缺少前缀时，开发者与打包工具需要额外判断模块名属于标准库还是 `node_modules` 依赖；开启本规则后，可让标准库依赖一眼可辨，同时在配合 `@qwqo/karin/smart-imports` 排序时稳定归入 `builtin` 层

## 对比示例

::: code-group

```ts [❌ 违规写法]
import fs from 'fs'
import path from 'path'
import { createHash } from 'crypto'
import { readFile } from 'fs/promises'
```

```ts [✅ 规范写法]
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
```

:::

## 配置开关

在需要兼容极旧版本 Node.js 或特定打包器配置时，可通过 `unicorn.nodeProtocol: false` 单独关闭本规则，而不影响其他 Unicorn 精选规则

```ts
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  unicorn: {
    nodeProtocol: false,
  },
})
```

如果仅需在个别历史目录豁免，也可使用 `unicorn.overrides` 或扁平配置数组追加局部覆盖

```ts
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig(
  {},
  {
    files: ['legacy/**/*.js'],
    rules: {
      'unicorn/prefer-node-protocol': 'off',
    },
  },
)
```

## 相关链接

- [Unicorn 41 条全量索引](/rules/unicorn)
- [规则体系总览](/rules/overview)

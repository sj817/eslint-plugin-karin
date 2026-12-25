# 禁止通配重导出 export *

| 属性 | 说明 |
| :--- | :--- |
| 规则 ID | `no-restricted-syntax`（选择器 `ExportAllDeclaration`） |
| 来源插件 | ESLint 内置规则 |
| 默认级别 | `off`（`strictExports: true` 时为 `error`） |
| 自动修复 | 不支持 |
| 关联配置项 | `strictExports`、`strictExports.extraRestrictedSyntax` |

## 规则说明

该约束通过 ESLint 内置的 `no-restricted-syntax` 规则匹配 AST 节点 `ExportAllDeclaration`，拦截所有 `export * from '...'` 与 `export * as ns from '...'` 通配重导出语句，并提示 `禁止 export *，请逐个具名导出`

在 `src/configs/exports.ts` 中，开启 `strictExports` 后该约束会自动生效（默认豁免 `CONFIG_FILE_IGNORES`）。强制逐个具名导出能够显式声明包的公共 API 边界，防止内部辅助函数意外泄露，并降低打包器 Tree-shaking 失效与循环重导出冲突的风险

## 正反例对比

::: code-group

```ts [❌ 违规写法]
// 通配重导出会隐式暴露模块内所有符号，边界难以追踪
export * from './client'
export * from './utils'
```

```ts [✅ 规范写法]
export { createClient } from './client'
export { formatUrl, parseUrl } from './utils'

export type { ClientOptions } from './client'
```

:::

## 自定义与覆写

开启 `strictExports` 时，可通过 `extraRestrictedSyntax` 追加项目特有的 AST 语法限制，不会覆盖内置的 `ExportAllDeclaration` 拦截：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  strictExports: {
    extraRestrictedSyntax: [
      {
        message: '禁止使用 eval，请改用安全解析逻辑',
        selector: 'CallExpression[callee.name="eval"]',
      },
    ],
  },
})
```

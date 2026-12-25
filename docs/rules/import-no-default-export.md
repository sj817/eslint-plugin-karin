# 禁止默认导出 import-x/no-default-export

| 属性 | 说明 |
| :--- | :--- |
| 规则 ID | `import-x/no-default-export` |
| 来源插件 | `eslint-plugin-import-x` |
| 默认级别 | `off`（`strictExports: true` 时为 `error`） |
| 自动修复 | 不支持 |
| 关联配置项 | `strictExports`、`strictExports.files`、`strictExports.ignores` |

## 规则说明

`import-x/no-default-export` 禁止在模块中使用 `export default`，强制所有业务代码、工具库与内部模块统一采用具名导出。这能让 IDE 的自动导入、跨包符号重命名以及全文搜索保持高度一致，避免同一符号在不同调用方被随意命名为 `a`、`b`、`foo`

在 `src/configs/exports.ts` 中，当 `strictExports` 设为 `true` 或传入配置对象时，`createStrictExportsConfig` 会以 `error` 级别启用该规则，并默认通过 `CONFIG_FILE_IGNORES` 豁免天然依赖默认导出的文件：

- `**/*.config.{js,mjs,cjs,ts,mts,cts}`：Vite、Vitest、ESLint 等构建与工具配置文件
- `**/*.d.ts`：TypeScript 环境与模块类型声明文件
- `**/*.vue`：Vue 单文件组件

默认生效范围为 `JS_TS_FILES`（`**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}`）

## 正反例对比

::: code-group

```ts [❌ 违规写法]
export default function createClient(baseUrl: string) {
  return { baseUrl }
}
```

```ts [✅ 规范写法]
export function createClient(baseUrl: string) {
  return { baseUrl }
}
```

:::

## 自定义与覆写

通过 `strictExports` 即可开启，并可按需自定义生效范围 `files` 与豁免列表 `ignores`（注意：传入 `ignores` 会替换默认的 `CONFIG_FILE_IGNORES`，如需保留建议显式合并）：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  strictExports: {
    files: ['src/**/*.{ts,tsx}'],
    ignores: [
      '**/*.config.{js,mjs,cjs,ts,mts,cts}',
      '**/*.d.ts',
      '**/*.vue',
      'src/pages/**/*.tsx',
    ],
  },
})
```

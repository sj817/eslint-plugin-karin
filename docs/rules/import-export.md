# 拦截非法或重复导出 import-x/export

| 属性 | 说明 |
| :--- | :--- |
| 规则 ID | `import-x/export` |
| 来源插件 | `eslint-plugin-import-x` |
| 默认级别 | `error` |
| 自动修复 | 不支持 |
| 关联配置项 | `typescript` |

## 规则说明

`import-x/export` 用于拦截模块内部非法的导出冲突，包括重复导出同名的具名成员、同一模块声明多个 `export default`，以及多条 `export * from` 引入同名导出导致的二义性

该规则由 `src/configs/imports.ts` 中的 `importConfigs.recommended` 默认在 `JS_TS_FILES` 上以 `error` 级别开启。它与 [`strictExports`](/rules/import-no-default-export) 互补：即便项目未开启严格具名导出模式，也能守住单模块导出契约的基本合法性

## 正反例对比

::: code-group

```ts [❌ 违规写法]
// 同一模块重复导出同名常量
export const VERSION = '1.0.0'
export const VERSION = '1.0.1'

// 同一模块出现多个默认导出
export default function createApp() {}
export default class App {}
```

```ts [✅ 规范写法]
export const VERSION = '1.0.1'

export class App {}

export function createApp() {
  return new App()
}
```

:::

## 自定义与覆写

通常不建议关闭该规则。若在极少数涉及 TypeScript 函数重载或同名值与类型合并（declaration merging）的文件中出现误报，建议优先检查 `typescript` 解析器配置，或仅在目标文件局部关闭：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig().concat({
  files: ['src/types/merged.ts'],
  rules: {
    'import-x/export': 'off',
  },
})
```

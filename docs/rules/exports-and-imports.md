# 模块契约：导入解析与严格具名导出

`@qwqo/eslint-plugin-karin` 通过 `src/configs/imports.ts` 与 `src/configs/exports.ts` 两个模块共同维护工程的模块边界：前者集成 `eslint-plugin-import-x` 与 TypeScript 路径解析器，负责模块解析与引用合法性校验；后者提供可选的 `strictExports` 严格具名导出模式，从架构层面消除默认导出与通配重导出带来的隐式依赖与重构盲区

## 模块导入校验与解析

`createImportsConfig` 会按配置依次挂载三个扁平配置块，分别负责通用 JS/TS 导入校验、TypeScript 规则适配以及路径别名解析

### 生效范围与配置块结构

| 配置块名称 | 匹配文件 | 启用条件 | 核心职责 |
| --- | --- | --- | --- |
| `${prefix}/imports-recommended` | `JS_TS_FILES` (`**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}`) | 默认开启 | 启用 `eslint-plugin-import-x` 的 `recommended` 规则集，并显式关闭 `import-x/no-duplicates` |
| `${prefix}/imports-typescript` | `TS_FILES` (`**/*.{ts,mts,cts,tsx}`) | `typescript !== false` | 应用 `importConfigs.typescript` 规则覆盖，关闭已被 TypeScript 编译器覆盖的 `import-x/named` |
| `${prefix}/import-resolver` | `TS_FILES` (`**/*.{ts,mts,cts,tsx}`) | `typescript !== false` | 通过 `eslint-import-resolver-typescript` 注册 `import-x/resolver-next` 解析器 |

### 默认启用的 `import-x` 规则详解

`flatConfigs.recommended` 与 `flatConfigs.typescript` 共同决定了默认生效的导入规则集：

| 规则名 | JS 文件级别 | TS 文件级别 | 核心作用 |
| --- | --- | --- | --- |
| `import-x/no-unresolved` | `error` | `error` | 校验导入路径能否被实际解析，防止拼写错误、漏装依赖或别名配置失效 |
| `import-x/named` | `error` | `off` | 在 JS 中校验具名导入是否存在；TS 文件中交由 TypeScript 类型系统精准校验 |
| `import-x/namespace` | `error` | `error` | 校验通过命名空间导入（`import * as ns`）访问的属性是否真实存在 |
| `import-x/default` | `error` | `error` | 校验 `import foo from '...'` 目标模块是否真正声明了默认导出 |
| `import-x/export` | `error` | `error` | 拦截重复的具名导出、多重默认导出等非法导出声明 |
| `import-x/no-named-as-default` | `warn` | `warn` | 提醒不要用目标模块的某个具名导出名来接收它的默认导出，避免阅读混淆 |
| `import-x/no-named-as-default-member` | `warn` | `warn` | 提醒不要通过默认导入去访问目标模块已经具名导出的成员 |
| `import-x/no-self-import` | `warn` | `warn` | 拦截模块导入自身的低级错误，阻断最直接的循环依赖入口 |
| `import-x/no-duplicates` | `off` | `off` | 交由内置 [`@qwqo/karin/smart-imports`](/rules/smart-imports) 统一做同源合并与去重 |

::: tip 为什么关闭 `import-x/no-duplicates`？
内置规则 `@qwqo/karin/smart-imports` 不仅能发现同源重复导入，还能在 `--fix` 时安全合并默认导入、具名导入与内联类型导入，同时规避 TypeScript `TS1363`（默认类型导入与具名类型导入不能合并为同一条语句）报错。若同时保留 `import-x/no-duplicates`，两者的修复器会在合并策略与排序顺序上产生重复提示
:::

### 正反例对比

::: code-group

```ts [❌ 违规写法]
// import-x/no-unresolved：路径或别名不存在
import { loadConfig } from '@/config/not-exists'

// import-x/default：目标模块只有具名导出，没有 export default
import logger from './logger'

// import-x/export：同一模块重复导出同名标识符
export const VERSION = '1.0.0'
export const VERSION = '1.0.1'

// import-x/no-self-import：模块导入自身
import { helper } from './current-module'
```

```ts [✅ 规范写法]
import { loadConfig } from '@/config/env'
import { logger } from './logger'

export const VERSION = '1.0.1'

export const helper = () => 'ok'
```

:::

### TypeScript 路径别名解析配置

当 `typescript` 未显式设为 `false` 时，`src/configs/imports.ts` 会自动注入 `eslint-import-resolver-typescript`：

```ts
createTypeScriptImportResolver({
  alwaysTryTypes: true,
  noWarnOnMultipleProjects: true,
  ...(tsOpts.projects ? { project: tsOpts.projects } : {}),
})
```

- `alwaysTryTypes: true`：即使包入口只有类型声明文件（如 `@types/*` 或纯 `types` 导出字段），也会主动尝试解析其类型路径
- `noWarnOnMultipleProjects: true`：在 Monorepo 或多 `tsconfig.json` 仓库中保持静默，避免重复告警
- `projects`：对应 `defineConfig({ typescript: { projects: ... } })`，在多包工程中可显式指定 `tsconfig` 路径列表以加速别名解析

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  typescript: {
    projects: ['tsconfig.json', 'packages/*/tsconfig.json'],
  },
})
```

### 按需启用循环依赖与空导入防护

默认预设刻意没有将开销较高的 `import-x/no-cycle` 设为全局强制项，以便在大型仓库中保持秒级 Lint 响应。如果希望在核心库或 CI 阶段额外检查深层循环依赖，可以在 flat config 末尾按需追加：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig(
  {
    typescript: true,
  },
  {
    files: ['src/**/*.ts'],
    rules: {
      'import-x/no-cycle': ['error', { maxDepth: 3 }],
      'import-x/no-empty-named-blocks': 'error',
    },
  },
)
```

::: tip `import-x/no-empty-named-blocks` 与类型扩充的区别
如果项目中存在用于触发 `declare module` 的空类型导入（如 `import type {} from 'karin'`），请注意它是合法的 TypeScript 语法；若启用 `import-x/no-empty-named-blocks`，建议先确认目标插件版本对 `import type {}` 的兼容行为，避免误报
:::

## 严格具名导出模式（`strictExports`）

`strictExports` 默认为 `false`（关闭），适用于对 API 契约、Tree-shaking 与重构可控性要求较高的组件库、SDK 与 Monorepo 核心包。开启后，`src/configs/exports.ts` 会生成 `${prefix}/strict-exports` 配置块

### 为什么禁止 `export default` 与 `export *`？

在大型 TypeScript 工程与多包仓库中，默认导出和通配重导出是两类最常见的架构腐化源头：

| 禁止语法 | 底层规则 | 架构风险 | 改用具名导出后的收益 |
| --- | --- | --- | --- |
| `export default ...` | `import-x/no-default-export: 'error'` | 导入方可随意起名，导致同一符号在仓库中出现多种别称，全局重命名、检索与代码审查成本飙升 | 全仓库符号名称唯一可追踪，IDE 自动补全与跨包重构 100% 确定 |
| `export * from '...'` | `no-restricted-syntax`（选择器 `ExportAllDeclaration`） | 隐式泄漏子模块的内部实现细节；多个子模块同名导出时会静默冲突或互相遮蔽；不利于人工审阅公共 API 面 | 每个对外暴露的符号都在入口文件显式列出，边界清晰且利于 Tree-shaking |

::: code-group

```ts [❌ 违规写法]
// 禁止默认导出（import-x/no-default-export）
export default function createClient () {
  return {}
}

// 禁止通配重导出（ExportAllDeclaration）
export * from './client'
export * from './types'
```

```ts [✅ 规范写法]
export function createClient () {
  return {}
}

export { createClient } from './client'
export type { ClientOptions, ClientResponse } from './types'
```

:::

### 默认豁免列表与原因

为了避免误伤框架约定与工具链文件，`strictExports` 默认使用 `src/constants.ts` 中定义的 `CONFIG_FILE_IGNORES` 作为 `ignores`：

```ts
export const CONFIG_FILE_IGNORES: string[] = [
  '**/*.config.{js,mjs,cjs,ts,mts,cts}',
  '**/*.d.ts',
  '**/*.vue',
]
```

- `**/*.config.{js,mjs,cjs,ts,mts,cts}`：Vite、Vitest、Rollup、ESLint、TSUp 等构建与工具配置文件普遍要求 `export default`
- `**/*.d.ts`：环境声明与第三方模块补丁文件遵循 TypeScript 声明约定，不适用业务源码导出约束
- `**/*.vue`：Vue 单文件组件编译产物天然以默认导出形式暴露组件实例

### 开启方式与自定义豁免

`strictExports` 支持直接传 `true` 使用默认配置，也支持传入 `StrictExportsOptions` 对象（定义于 `src/types.ts`）精细控制作用范围、豁免路径与额外 AST 限制：

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `files` | `string[]` | `JS_TS_FILES` | 生效的文件匹配模式 |
| `ignores` | `string[]` | `CONFIG_FILE_IGNORES` | 豁免默认导出与 `export *` 限制的文件模式 |
| `extraRestrictedSyntax` | `RestrictedSyntaxEntry[]` | `[]` | 追加的自定义 AST 语法限制条目（`{ message, selector }`） |

::: code-group

```ts [快速开启]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  strictExports: true,
})
```

```ts [自定义豁免与作用范围]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  strictExports: {
    files: ['packages/*/src/**/*.{ts,tsx}'],
    ignores: [
      '**/*.config.{js,mjs,cjs,ts,mts,cts}',
      '**/*.d.ts',
      '**/*.vue',
      '**/pages/**/*.{ts,tsx}',
    ],
    extraRestrictedSyntax: [
      {
        message: '禁止使用 export * as ns，请显式命名导出对象',
        selector: 'ExportAllDeclaration[exported!=null]',
      },
    ],
  },
})
```

:::

::: tip 注意 `ignores` 是覆盖而非追加
传入 `strictExports.ignores` 时会直接替换默认的 `CONFIG_FILE_IGNORES`。如需保留对配置文件、`.d.ts` 与 `.vue` 的豁免，请记得在自定义数组中一并保留上述三条模式
:::

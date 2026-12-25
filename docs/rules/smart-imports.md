# 智能导入排序 smart-imports

`@qwqo/karin/smart-imports` 是 `@qwqo/eslint-plugin-karin` 内置的 AST 布局规则（`type: 'layout'`，`fixable: 'code'`），在 `createPerfectionistConfig()` 中默认以 `error` 级别启用。它接管并替代 `perfectionist/sort-imports`、`perfectionist/sort-named-imports` 与 `import-x/no-duplicates`，以**视觉轮廓平滑、执行顺序安全、与 TypeScript 编译语义零冲突**为设计目标

## 分段模型与三段正金字塔

规则会对 `Program.body` 中**每一段连续的 `ImportDeclaration` 区域**独立归类与重排（若中间穿插了变量声明或其他语句，则分为互不跨越的多个批次）。每条导入被划入 4 个逻辑分段之一，非空段之间以**恰好 1 个空行**分隔，空段自动省略：

| 分段 | 判定条件（按源码优先级） | 组内排序策略 |
| :--- | :--- | :--- |
| `side-effect` | 非纯类型导入且 `specifiers.length === 0`（如 `import './polyfill'`） | **严格保持原始相对顺序**（`originalIndex` 升序），不参与金字塔重排 |
| `external` | 非纯类型、有绑定，且模块来源权重为 `0`（Node 内置）或 `1`（第三方包） | 同源合并后按正金字塔比较器排列 |
| `project` | 非纯类型、有绑定，且模块来源权重为 `2`（`internalPattern` 内部包/别名）或 `3`（相对路径） | 同源合并后按正金字塔比较器排列 |
| `type` | `importKind === 'type'`，或所有具名说明符均标记了内联 `importKind === 'type'` | 同源合并后按正金字塔比较器排列 |

其中，`import type {} from 'module-name'` 虽然 `specifiers` 为空，但 `importKind === 'type'` 的判定优先级高于 `specifiers.length === 0`，因此会被精准归入 `type` 分段，既不会被误判为运行时副作用，也不会被错误移动至文件顶部

### 完整重排对比

::: code-group

```ts [❌ 修复前：杂乱穿插]
import type { UserProfile, AuthToken } from './types'
import { formatText } from './utils/format'
import path from 'path'
import { readFile } from 'fs/promises'
import { createLogger } from '@/core/logger'
import yaml from 'yaml'
import type { Linter } from 'eslint'
```

```ts [✅ eslint --fix 后：三段正金字塔]
import yaml from 'yaml'
import path from 'node:path'
import { readFile } from 'node:fs/promises'

import { createLogger } from '@/core/logger'
import { formatText } from './utils/format'

import type { Linter } from 'eslint'
import type { AuthToken, UserProfile } from './types'
```

:::

> [!TIP]
> 在默认配置下，`unicorn/prefer-node-protocol` 会同时将 `path` 与 `fs/promises` 自动修复为 `node:path` 与 `node:fs/promises`，两者配合可在一次保存内收敛

## 正金字塔排序与语义平局打破

`external`、`project` 与 `type` 三个分段共用 `src/rules/shared.ts` 中的 `comparePyramidItems` 比较器。排序严格依次遵循以下 5 个维度：

1. **单行居上，多行沉底**：`isMultiline` 不同时，单行语句恒排在多行语句之前
2. **视觉字符长度升序**：比较 `measureVisualLength(codeText)`（即剥离 `\r\n` 为 `\n` 后不含前置注释的语句本体长度），短行在上、长行在下形成正金字塔
3. **模块来源语义权重**：长度完全相同时，按 `sourceRank` 升序排列：
   - `0`：Node.js 内置模块（含 `node:` 前缀及 `node:module` 中的 `builtinModules` 名单）
   - `1`：第三方 npm 依赖
   - `2`：命中 `internalPattern` 正则的内部包或路径别名
   - `3`：以 `.` 开头的相对路径
4. **模块路径自然排序**：权重仍相同时，使用 `compareNatural(left.source, right.source)`
5. **语句全文自然排序兜底**：最后比较 `compareNatural(left.codeText, right.codeText)`，保证结果全局确定、永不抖动

### 自然排序与等长平局打破

`src/rules/shared.ts` 使用 `Intl.Collator('en-US', { numeric: true, sensitivity: 'base' })` 实现不区分大小写的自然数字序比较（例如 `v2` 排在 `v10` 前），当 Collator 判定等价时再用 UTF-16 码点（`<` / `>`）稳定兜底

```ts
// 均为 27 字符：node: 内置 (rank 0) 稳定排在第三方包 (rank 1) 之前
import { c } from 'node:os'
import { d } from 'zzzzzzz'

// 均为 26 字符：internalPattern 内部别名 (rank 2) 稳定排在相对路径 (rank 3) 之前
import { a } from '@app/a'
import { b } from './ab/c'
```

## 同源合并机制与 TS1363 防护

规则会在同一分段内，按照复合键 `mergeKey = "${section}::${importKind}::${source}::${attributesSuffix}"` 将来自同一模块、同一导入属性（如 `with { type: 'json' }`）的记录聚入合并桶

### 合并去重与值导入覆盖内联类型

合并组内的具名说明符按 `importedName:localName` 去重并做双键自然排序（先比原名 `importedName`，同名时再比别名 `localName`）：

- 若同一符号既出现内联 `type Foo` 又出现值导入 `Foo`，**值导入会自动覆盖内联 `type` 标记**
- 若存在默认导入与具名导入（且默认导入名不冲突），自动合并为 `import Default, { a, b } from 'mod'`
- 若合并桶中包含两个**不同名**的默认导入（如 `import A from './m'` 与 `import B from './m'`），候选记录会被安全分流为独立语句，不强制吞并
- 只要原合并组中有任意一条是多行语句，或合并后单行长度超过 `100` 字符（且存在具名说明符），序列化结果会自动展开为带尾逗号的多行格式

::: code-group

```ts [❌ 修复前：同源重复与内联类型冗余]
import { trimText } from './format'
import mainFormatter from './format'
import { padText, type trimText } from './format'
```

```ts [✅ eslint --fix 后：安全合并并覆盖内联类型]
import mainFormatter, { padText, trimText } from './format'
```

:::

### TS1363 语法错误防护

在 TypeScript 中，同时写入 `import type Def, { Named } from './types'` 会直接触发编译错误 `TS1363: A type-only import can specify a default import or named bindings, but not both.`

`canImportNodeMerge()` 在源码层面对合并资格做了严格守卫：

- `section === 'side-effect'` 或存在前置紧贴注释（`prefixText.length > 0`）的语句：**不参与合并**
- 包含命名空间导入（`import * as ns from '...'`）的语句：**不参与合并**
- 在 `type` 分段中，**只要包含 `ImportDefaultSpecifier` 或说明符为空（`import type {} from '...'`），一律拒绝合并**

::: code-group

```ts [❌ 修复前：含默认类型导入与具名类型导入]
import type DefaultConfig from './types'
import type { ZebraOption, AlphaOption } from './types'
import type { BetaOption } from './types'
```

```ts [✅ eslint --fix 后：具名合并，默认类型保持独立]
import type DefaultConfig from './types'
import type { AlphaOption, BetaOption, ZebraOption } from './types'
```

:::

## 多行折行沉底与原位排序

当某条导入包含大量具名说明符而跨越多行时，规则同时做两件事：

1. 调用 `sortSpecifiersInPlace()` 在**保留原始折行、缩进与尾逗号**的前提下，从后向前替换各具名槽位，实现大括号内部标识符的自然排序
2. 在金字塔比较中将 `isMultiline === true` 的语句统一沉至该分段最底部，避免多行导入插在单行阶梯中间打断视觉结构

::: code-group

```ts [❌ 修复前：多行语句打断单行阶梯]
import {
  omegaMiddleware,
  alphaMiddleware,
  gammaMiddleware,
  betaMiddleware,
} from './middlewares'
import { boot } from './boot'
import { loadEnv } from '@/config/env'
```

```ts [✅ eslint --fix 后：内部排好序并整体沉底压阵]
import { boot } from './boot'
import { loadEnv } from '@/config/env'
import {
  alphaMiddleware,
  betaMiddleware,
  gammaMiddleware,
  omegaMiddleware,
} from './middlewares'
```

:::

## 前置注释保护、Import Attributes 与换行符保留

- **紧贴注释随行迁移，文件头 JSDoc 原位保留**：`resolveAttachedStart()` 仅回溯与节点间隔 `<= 1` 行的连续紧贴注释；如果注释位于文件第 1 行且为块级 JSDoc（`/*` 后紧跟 `*`），绝不会被吞入导入块一起移动。带前置紧贴注释的导入会被标记为不可合并，避免注释丢失或归属错乱
- **Import Attributes 原样识别与隔离**：`extractAttributesSuffix()` 会提取 `from 'pkg'` 之后的附加属性（如 `with { type: 'json' }`），并将其纳入 `mergeKey`。带有不同 `with { ... }` 属性的同源导入不会被错误合并
- **跨平台 CRLF / LF 自适应保留**：`detectLineEnding()` 检测源码是否包含 `\r\n` 并在重建整段文本时沿用原文件换行符；视觉宽度测量 `measureVisualLength()` 会先将 `\r\n` 归一化为 `\n`，确保 Windows 与 Unix 上排序结果完全一致

::: code-group

```ts [❌ 修复前：副作用与类型扩充混杂]
import { startApp } from './app'
import './init-telemetry'
import type {} from '@app/module-augment'
import './load-dotenv'
import type { AppOptions } from './types'
```

```ts [✅ eslint --fix 后：副作用置顶保序，空类型扩充稳居底部]
import './init-telemetry'
import './load-dotenv'

import { startApp } from './app'

import type {} from '@app/module-augment'
import type { AppOptions } from './types'
```

:::

## 配置选项与用法

`smart-imports` 的 JSON Schema 仅接受一个可选属性 `internalPattern`（`additionalProperties: false`）：

| 选项 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `internalPattern` | `string[]` | `['^@/', '^~/']` | 正则字符串列表，匹配的模块来源会被归入权重 `2`（`project` 分段） |

在 `defineConfig()` 中只需在顶层传入 `internalPattern`，框架会同步透传给 `smart-imports` 与 `smart-exports`：

```ts
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  internalPattern: ['^@/', '^~/', '^@karinjs/'],
})
```

若要单独在自定义 Flat Config 中使用该规则：

```ts
import { plugin } from '@qwqo/eslint-plugin-karin'

export default [
  {
    plugins: { '@qwqo/karin': plugin },
    rules: {
      '@qwqo/karin/smart-imports': ['error', { internalPattern: ['^@/', '^~/'] }],
    },
  },
]
```

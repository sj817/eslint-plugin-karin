# 智能重导出排序 smart-exports

`@qwqo/karin/smart-exports` 是面向模块聚合出口（如 `src/index.ts` Barrel 文件）设计的原生 AST 布局规则（`type: 'layout'`，`fixable: 'code'`），在 `createPerfectionistConfig()` 中默认以 `error` 级别启用。它接管并替代 `perfectionist/sort-exports` 与 `perfectionist/sort-named-exports`

## 为何采用两段正金字塔而非碎片化分组

在 `import` 区域中，开发者需要快速区分外部依赖与项目代码，因此适合多段分层。但在重导出（re-export）场景下，一个入口文件通常只负责汇总当前包或子模块的公共 API，若照搬 `node:` / 第三方 / 内部包 / 相对路径 / 类型 五组切分，很容易产生大量“一行一空行”的孤岛断层与倒沙漏轮廓

`@qwqo/karin/smart-exports` 将每段连续的重导出声明（`ExportAllDeclaration` 或带 `source` 的 `ExportNamedDeclaration`）精炼为 **两座正金字塔**：

| 分段 | 判定条件 | 组内排序策略 |
| :--- | :--- | :--- |
| `value`（值重导出） | 非纯类型重导出（含 `export * from '...'` 与值具名重导出） | 同源合并后按正金字塔比较器排列 |
| `type`（纯类型重导出） | `exportKind === 'type'`，或所有具名说明符均为 `exportKind === 'type'` | 同源合并后按正金字塔比较器排列 |

两段之间以**恰好 1 个空行**分隔，若某一段为空则不输出多余空行。在等长平局打破时，仍会沿用 `src/rules/shared.ts` 中的 `sourceRank` 语义权重（`0` Node 内置 → `1` 第三方 → `2` `internalPattern` → `3` 相对路径）与自然字母序，确保排列完全稳定

> [!NOTE]
> 不带 `from` 模块源的本地导出声明（例如 `export const foo = 1` 或 `export { foo }`）不属于重导出语句，不会被纳入排序批次；它们会作为边界自然分隔前后两段连续的重导出区域

## 同源 re-export 合并机制

与 `smart-imports` 共享底层工具，`smart-exports` 会在同一分段内按 `mergeKey = "${section}::${source}::${attributesSuffix}"` 自动合并同源具名重导出：

- **自动去重与排序**：按 `localName:exportedName` 去重，使用双键自然排序（先比原名 `localName`，相同再比导出别名 `exportedName`）
- **值导出覆盖内联类型**：合并组中同一项同时出现内联 `type Foo` 与值 `Foo` 时，保留值导出形式
- **别名冲突安全保护**：`canJoinExportBucket()` 会检查已占用的 `exportedName`；如果两处重导出将不同本地符号映射为相同的外部导出名，则不会强制合入同一桶
- **不可合并边界**：`export * from '...'`（`ExportAllDeclaration`）、无说明符的重导出以及带前置紧贴注释的语句均保持独立，不参与合并
- **超长自动折行**：若原合并组中任意一条本身是多行写法，或合并后单行总长度超过 `100` 字符，自动输出带尾逗号的多行重导出格式

## Barrel `index.ts` 实战正反例

### 杂乱五组碎片收敛为两段正金字塔

::: code-group

```ts [❌ 修复前：碎片空行 + 同源分散 + 倒沙漏轮廓]
export { EventEmitter } from 'node:events'

export { parse as parseYaml } from 'yaml'

export { createClient } from '@/client'

export { runTask } from './runner'
export { unloadPlugin } from './plugin'
export { loadPlugin } from './plugin'

export type { RunnerOptions, PluginContext } from './types'
```

```ts [✅ eslint --fix 后：紧致两段正金字塔]
export { runTask } from './runner'
export { createClient } from '@/client'
export { parse as parseYaml } from 'yaml'
export { EventEmitter } from 'node:events'
export { loadPlugin, unloadPlugin } from './plugin'

export type { PluginContext, RunnerOptions } from './types'
```

:::

### 多行重导出沉底与内部标识符自然排序

::: code-group

```ts [❌ 修复前：多行导出卡在单行中间且内部无序]
export {
  zetaHelper,
  alphaHelper,
  betaHelper,
  omegaHelper,
} from './helpers'
export { start } from './start'
export type {
  ZebraConfig,
  AlphaConfig,
  BetaConfig,
} from './config'
export type { Id } from './id'
```

```ts [✅ eslint --fix 后：单行居上、多行沉底、内部有序]
export { start } from './start'
export {
  alphaHelper,
  betaHelper,
  omegaHelper,
  zetaHelper,
} from './helpers'

export type { Id } from './id'
export type {
  AlphaConfig,
  BetaConfig,
  ZebraConfig,
} from './config'
```

:::

### 通配重导出、导出属性与注释保护

`export * from '...'` 与普通值重导出同处 `value` 段并按视觉长度参与正金字塔排序；带有 `with { type: 'json' }` 等属性的语句会按 `attributesSuffix` 隔离合并键；文件顶部独立 JSDoc 不会被吞入，而紧贴某条重导出的注释会随该语句整体移动且禁止其参与合并：

```ts
/**
 * 模块公共出口
 */
export * from './constants'
export { version } from './meta'
export { default as schema } from './schema.json' with { type: 'json' }

export type { PublicOptions } from './types'
```

> [!TIP]
> 在库工程中若希望彻底禁止 `export *`，可配合开启 `strictExports: true`，详见 [导出边界与模块解析](/rules/exports-and-imports)

## 配置选项与用法

`smart-exports` 与 `smart-imports` 的选项结构完全一致，仅接收可选的 `internalPattern`：

| 选项 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `internalPattern` | `string[]` | `['^@/', '^~/']` | 用于计算等长语句的语义权重（命中归为权重 `2`），不影响两段大分组 |

在 `defineConfig()` 中统一配置：

```ts
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  internalPattern: ['^@/', '^~/', '^@karinjs/'],
})
```

独立引入方式：

```ts
import { plugin } from '@qwqo/eslint-plugin-karin'

export default [
  {
    plugins: { '@qwqo/karin': plugin },
    rules: {
      '@qwqo/karin/smart-exports': ['error', { internalPattern: ['^@/', '^~/'] }],
    },
  },
]
```

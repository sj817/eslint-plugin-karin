# Node.js + TS 工程样板拆解

`examples/node-ts/` 演示了一个典型的 TypeScript 服务端任务调度模块。它开启了圈复杂度上限、内部路径别名分组与严格具名导出，所有 4 个源码文件均通过 `tests/examples.test.ts` 的零错误零警告校验

## 配置文件要点

<<< @/../examples/node-ts/eslint.config.ts

- `complexity: 10`：在 `src/configs/base.ts` 中启用原生 ESLint `complexity` 规则，强制拆分过深嵌套的业务逻辑
- `internalPattern: ['^@app/']`：把 `@app/*` 工作区内部模块与相对路径统一归入导入金字塔的项目内部代码段
- `strictExports: true`：启用 `src/configs/exports.ts` 的严格具名导出策略，禁止 `export default` 与 `export *`

## 类型定义（`src/types.ts`）

<<< @/../examples/node-ts/src/types.ts

- **严格具名导出**：使用 `export interface AppConfig` 与 `export interface TaskResult`，杜绝默认导出
- **不可变接口成员**：所有属性均标记为 `readonly`，避免配置对象与返回值在下游被意外改写
- **接口属性自然排序**：`entry` → `retries`、`normalized` → `timeoutMs` 符合字母顺序排列规范

## 领域错误类（`src/errors.ts`）

<<< @/../examples/node-ts/src/errors.ts

- **类成员可见性排序**：遵循 `src/configs/typescript.ts` 中的 `@typescript-eslint/member-ordering`，依次排列 `public-instance-field`（`code`）→ `#private-instance-field`（`#createdAt`）→ `constructor` → 实例方法（`toSummary`）
- **不可变原生私有字段**：`readonly #createdAt: number` 符合 `@typescript-eslint/prefer-readonly` 与现代 ECMAScript 私有字段写法
- **方法前后留白**：`@stylistic/lines-between-class-members` 在 `constructor` 与 `toSummary()` 之间自动保留空行
- **Error `cause` 链传递**：构造函数接收 `options?: { cause?: unknown }` 并透传给 `super(message, options)`，完整保留底层异常堆栈

## 纯函数辅助模块（`src/helper.ts`）

<<< @/../examples/node-ts/src/helper.ts

- **连续单行守卫**：`clampTimeout` 中 `if (Number.isNaN(value)) return fallback` 与 `if (value <= 0) return fallback` 紧邻排列，且符合 `@qwqo/karin/concise-guard` 与逻辑分段空行例外规则（连续 `if` 允许紧邻）
- **逻辑分段呼吸空行**：变量声明与后续控制流、控制流与 `return` 语句之间均保持清晰空行
- **Unicorn 现代 API 规范**：
  - 使用 `Number.isNaN(value)` 而非全局 `isNaN`（`unicorn/prefer-number-properties`）
  - 使用 `trimmed.replaceAll('\\', '/')` 而非正则全局替换（`unicorn/prefer-string-replace-all`）
  - 使用 `.slice(0, 256)` 而非 `substring` / `substr`（`unicorn/prefer-string-slice`）
  - 使用 `structuredClone(payload)` 替代手写深拷贝（`unicorn/prefer-structured-clone`）
  - 未启用 `numericSeparators`，因此使用 `30 * 1000` 与 `5 * 60 * 1000` 而非 `30_000`

## 入口调度类（`src/index.ts`）

<<< @/../examples/node-ts/src/index.ts

- **智能三段式导入金字塔**：
  1. 外部依赖：`node:path`、`yaml`、`node:fs/promises`（且均严格遵循 `unicorn/prefer-node-protocol`）
  2. 项目内部代码：`./helper` 与匹配 `^@app/` 的 `@app/core/logger`
  3. 纯类型导入：`import type { AppConfig, TaskResult } from './types'`
- **显式后台异步触发**：`void logger.flushAsync()` 配合 `no-void: ['error', { allowAsStatement: true }]` 与 `@typescript-eslint/no-floating-promises: ['error', { ignoreVoid: true }]`，明确表达“故意不等待该异步任务”
- **成员排序与留白**：与 `TaskExecutionError` 一致，先声明 `public readonly name` 与 `readonly #timeoutMs`，再接 `constructor`，空一行后声明 `run` 方法

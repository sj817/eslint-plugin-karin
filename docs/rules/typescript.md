# TypeScript 与类型感知

`@qwqo/eslint-plugin-karin` 在 `src/configs/typescript.ts` 中采用**轻量高信噪比**策略：默认基于 TypeScript 官方解析服务的 `projectService` 开启 6 条经过实战验证的核心类型感知规则，并搭配类成员修饰符分组顺序与类型测试文件豁免

> [!NOTE]
> `src/configs/typescript.ts` 本身**并未**默认开启全量 `strictTypeChecked` 中的高噪音规则（如 `no-misused-promises`、`await-thenable`、`no-unnecessary-condition` 或 `explicit-member-accessibility`）。若项目需要更严格的检查，可直接通过 `typescript.overrides` 按需追加，下文也会给出推荐写法

## 配置块结构

当 `options.typescript !== false` 时，`createTypeScriptConfig()` 会依次输出以下配置块：

| 配置块名称 | 生效文件 | 触发条件 | 作用 |
| :--- | :--- | :--- | :--- |
| `${prefix}/class-members` | `TS_FILES`（`**/*.{ts,mts,cts,tsx}`） | `typescript !== false` | 约束类成员修饰符声明顺序（非类型感知） |
| `${prefix}/project-service` | `TS_FILES` | `typeAware !== false` | 配置 `parserOptions.projectService` 与 `tsconfigRootDir` |
| `${prefix}/typed` | `TS_FILES` | `typeAware !== false` | 开启 6 条类型感知规则并关闭冲突的原生 JS 规则，同时合并 `tsOpts.overrides` |
| `${prefix}/type-tests` | `TYPE_TEST_FILES`（`**/*.test-d.ts`） | `typeAware !== false` | 在类型测试文件中关闭 `@typescript-eslint/no-floating-promises` |
| `${prefix}/typescript-overrides` | `TS_FILES` | `typeAware === false` 且存在 `overrides` | 非类型感知模式下应用自定义覆盖 |

## 非类型感知规则：类成员分组顺序

`@typescript-eslint/member-ordering` 不依赖类型检查器，即使设置 `typeAware: false` 依然生效。`src/configs/typescript.ts` 固定按以下顺序分组：

1. `signature`（索引签名）
2. `static-field`（静态字段）
3. `public-instance-field`（公开实例字段）
4. `protected-instance-field`（受保护实例字段）
5. `private-instance-field`（TypeScript 私有实例字段）
6. `#private-instance-field`（ECMAScript 原生私有字段）
7. `constructor`（构造函数）

配合 `src/configs/base.ts` 中的 `@stylistic/lines-between-class-members`，字段组内紧凑排列，构造函数与各方法前后自动留空 1 行：

::: code-group

```ts [❌ 违规：constructor 与静态字段穿插在私有字段之前]
export class ConnectionPool {
  readonly #endpoints: string[]

  constructor (name: string, endpoints: string[]) {
    this.name = name
    this.#endpoints = endpoints
  }

  public static readonly version = '1.0.0'
  public readonly name: string
  protected maxIdle = 8
}
```

```ts [✅ 规范：按修饰符分组后进入 constructor]
export class ConnectionPool {
  public static readonly version = '1.0.0'
  public readonly name: string
  protected maxIdle = 8
  readonly #endpoints: string[]

  constructor (name: string, endpoints: string[]) {
    this.name = name
    this.#endpoints = endpoints
  }
}
```

:::

## 类型感知核心规则详解

以下 6 条规则均位于 `${prefix}/typed` 配置块中，要求 `typeAware !== false`：

| 规则名 | 源码配置 | 自动修复 | 同步关闭的原生规则 |
| :--- | :--- | :--- | :--- |
| `@typescript-eslint/no-floating-promises` | `['error', { ignoreVoid: true }]` | 否 | — |
| `@typescript-eslint/no-implied-eval` | `'error'` | 否 | `'no-implied-eval': 'off'` |
| `@typescript-eslint/no-unused-private-class-members` | `'error'` | 否 | `'no-unused-private-class-members': 'off'` |
| `@typescript-eslint/prefer-promise-reject-errors` | `['error', { allowThrowingAny: true, allowThrowingUnknown: true }]` | 否 | — |
| `@typescript-eslint/prefer-readonly` | `'error'` | 是 | — |
| `@typescript-eslint/require-array-sort-compare` | `['error', { ignoreStringArrays: true }]` | 否 | — |

### 悬空 Promise 与 `void` 契约（`no-floating-promises`）

忘记处理异步调用的 Promise 会导致拒绝异常逃逸出 `try / catch`。规则配置为 `{ ignoreVoid: true }`，与 `src/configs/base.ts` 中的 `no-void: ['error', { allowAsStatement: true }]` 配合形成明确语义：

- **需要等待结果或异常**：使用 `await` 或 `.then(...)` / `.catch(...)`
- **刻意放到后台执行的异步任务**：在语句前显式加上 `void` 标记

::: code-group

```ts [❌ 违规：未处理的悬空 Promise]
const saveAuditLog = async (action: string): Promise<void> => {
  await fetch('/api/audit', { body: action, method: 'POST' })
}

export const handleLogin = async (): Promise<void> => {
  saveAuditLog('user.login')
}
```

```ts [✅ 规范：await 或显式 void]
const saveAuditLog = async (action: string): Promise<void> => {
  await fetch('/api/audit', { body: action, method: 'POST' })
}

export const handleLogin = async (): Promise<void> => {
  await saveAuditLog('user.login')

  // 故意异步后台执行，显式标注意图并兜底异常
  void saveAuditLog('user.login.telemetry').catch(() => {})
}
```

:::

### 禁止隐式代码求值（`no-implied-eval`）

替换原生 `no-implied-eval`，借助类型信息识别 `setTimeout`、`setInterval`、`setImmediate`、`execScript` 中传入的字符串或变量（即使该变量类型为 `string` 也能被精准捕获）：

::: code-group

```ts [❌ 违规：向 setTimeout 传入字符串代码]
const code = 'console.log(1)'
setTimeout(code, 100)
```

```ts [✅ 规范：传入函数回调]
setTimeout(() => {
  console.log(1)
}, 100)
```

:::

### 未使用私有类成员检查（`no-unused-private-class-members`）

替换原生 `no-unused-private-class-members`，同时识别 `#private` 原生私有字段与 TypeScript 的 `private` 字段/方法，避免重构后残留死状态：

::: code-group

```ts [❌ 违规：仅赋值从未读取的私有字段]
export class SessionManager {
  #createdAt = Date.now()
  private token: string

  constructor (token: string) {
    this.token = token
  }

  public getToken (): string {
    return this.token
  }
}
```

```ts [✅ 规范：移除未使用的私有成员]
export class SessionManager {
  private readonly token: string

  constructor (token: string) {
    this.token = token
  }

  public getToken (): string {
    return this.token
  }
}
```

:::

### Promise 拒绝必须使用 `Error`（`prefer-promise-reject-errors`）

确保 `Promise.reject(...)` 传入 `Error` 实例以保留完整调用栈，同时配置 `{ allowThrowingAny: true, allowThrowingUnknown: true }` 以兼容 `catch (err)` 中的错误透传场景：

::: code-group

```ts [❌ 违规：直接 reject 字符串字面量]
export const loadConfig = (path: string): Promise<string> => {
  if (!path) return Promise.reject('missing path')

  return Promise.resolve(path)
}
```

```ts [✅ 规范：reject 标准 Error 对象]
export const loadConfig = (path: string): Promise<string> => {
  if (!path) return Promise.reject(new Error('missing path'))

  return Promise.resolve(path)
}
```

:::

### 私有成员自动收紧为只读（`prefer-readonly`）

如果类中的 `private` 或 `#private` 成员仅在构造函数内赋值、从未在其它位置修改，规则会自动通过 `eslint --fix` 补齐 `readonly` 修饰符：

::: code-group

```ts [❌ 修复前]
export class TokenSigner {
  #secret: string
  #counter = 0

  constructor (secret: string) {
    this.#secret = secret
  }

  public nextSignature (): string {
    this.#counter += 1

    return `${this.#secret}:${this.#counter}`
  }
}
```

```ts [✅ eslint --fix 后：#secret 自动补齐 readonly]
export class TokenSigner {
  readonly #secret: string
  #counter = 0

  constructor (secret: string) {
    this.#secret = secret
  }

  public nextSignature (): string {
    this.#counter += 1

    return `${this.#secret}:${this.#counter}`
  }
}
```

:::

### 数组 `.sort()` 比较器检查（`require-array-sort-compare`）

JavaScript 的 `Array.prototype.sort()` 默认按 UTF-16 字符串字典序排序，会导致 `[100, 25, 8].sort()` 得到 `[100, 25, 8]`。规则配置 `{ ignoreStringArrays: true }`，仅对非纯字符串数组强制要求比较函数：

::: code-group

```ts [❌ 违规：数字数组漏传比较器]
const scores = [100, 25, 8]
scores.sort()

// 字符串数组默认放行，零误报
const tags = ['zeta', 'alpha', 'beta']
tags.sort()
```

```ts [✅ 规范：为数字或对象提供明确比较函数]
const scores = [100, 25, 8]
scores.sort((a, b) => a - b)
```

:::

## 类型测试文件豁免

`${prefix}/type-tests` 配置块专门作用于 `TYPE_TEST_FILES`（`**/*.test-d.ts`），默认关闭 `@typescript-eslint/no-floating-promises`，方便使用 `expectTypeOf` 等类型断言工具编写测试而无需添加无意义的 `void`

## `projectService` 与 `TypeScriptOptions` 配置指南

`src/types.ts` 定义了 `TypeScriptOptions` 接口，全部字段说明如下：

| 选项 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `typeAware` | `boolean` | `true` | 是否开启基于 `projectService` 的类型感知规则；设为 `false` 可显著加快超大型仓库或 CI 轻量化检查速度 |
| `allowDefaultProject` | `string[]` | `undefined` | 未被任何 `tsconfig.json` 收录、但希望纳入默认类型服务的零散脚本通配列表（如 `['scripts/*.ts']`） |
| `tsconfigRootDir` | `string` | `process.cwd()` | 解析 `tsconfig.json` 的根目录 |
| `projects` | `string \| string[]` | `undefined` | 透传给 `eslint-import-resolver-typescript` 的 tsconfig 路径列表（见 `src/configs/imports.ts`） |
| `overrides` | `Linter.RulesRecord` | `undefined` | 自定义追加或覆写的 TypeScript 规则 |

### 常见配置场景

```ts
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  typescript: {
    // 1. 允许未收录于 tsconfig 的根目录脚本参与类型感知检查
    allowDefaultProject: ['scripts/*.ts'],
    // 2. Monorepo 子包显式指定 tsconfig 根目录与解析器项目路径
    tsconfigRootDir: import.meta.dirname,
    projects: ['./packages/*/tsconfig.json'],
    // 3. 按需补充更严格的类型感知或风格规则
    overrides: {
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/no-unnecessary-condition': 'warn',
      '@typescript-eslint/explicit-member-accessibility': ['error', { accessibility: 'explicit' }],
    },
  },
})
```

如果项目是纯 JavaScript，可直接传入 `typescript: false` 完全跳过 `createTypeScriptConfig()` 与 TS 导入解析器；如果仅需关闭耗时的类型服务而保留类成员顺序与基础语法检查，可传入 `typescript: { typeAware: false }`

> [!TIP]
> 若你在 `.ts` 文件中看到 `was not found by the project service` 报错，优先确认该文件是否已包含在 `tsconfig.json` 的 `include` 范围内；若它确属独立构建脚本，可将其路径加入 `allowDefaultProject`

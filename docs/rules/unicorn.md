# Unicorn 41 条精选白名单全解析

`eslint-plugin-unicorn` 的官方 `recommended` 预设包含了大量主观风格约束与容易破坏 TypeScript 类型的规则。`@qwqo/eslint-plugin-karin` 在 `src/configs/unicorn.ts` 中彻底弃用了 `recommended` 全量集，转而维护一份 **41 条高信噪比白名单**（40 条常驻规则 + 默认开启的 `unicorn/numeric-separators-style`），专注于抓真 Bug、防并发/引用陷阱与安全升级现代 API

## 为什么剔除官方 `recommended` 中高频误报规则？

在真实的 TypeScript 全栈工程里，直接开启 `recommended` 往往带来大量低收益摩擦甚至破坏性 `--fix`：

| 被剔除的典型规则 | 剔除原因 |
| --- | --- |
| `unicorn/no-null` | 破坏 JSON 契约（`{ data: null }`）、数据库可空字段与 React `Ref` 类型 |
| `unicorn/prevent-abbreviations` | 强制展开 `err`、`ctx`、`res`、`req`、`props`、`params` 等行业通用缩写，噪音极高 |
| `unicorn/no-array-for-each` / `no-array-reduce` | 一刀切禁用合法的命令式遍历与聚合表达，主观洁癖过强 |
| `unicorn/no-nested-ternary` | 适度的嵌套三元在渲染与映射表达式中反而简洁清晰 |
| `unicorn/prefer-includes` | 在部分联合类型场景下会影响 TypeScript 的控制流类型收窄 |
| `unicorn/no-array-sort` / `prefer-to-sorted` | 强制改用 ES2023 `toSorted()` 会导致低版本浏览器或旧运行时崩溃 |
| `unicorn/require-module-specifiers` | `--fix` 时可能把用于触发类型合并的 `import type {} from 'x'` 误删 |

::: tip 随时可局部开启或覆盖
如果团队确实想启用额外的 unicorn 规则，或关闭白名单中的某一条，可通过 `defineConfig({ unicorn: { overrides: { ... } } })` 自由调整；传 `unicorn: false` 可关闭整个 Unicorn 配置块
:::

## 异步并发与 Promise 陷阱（6 条）

这组规则专门拦截表面语法完全合法、但运行时会破坏并发、吞错或挂起执行流的异步缺陷

### `unicorn/no-await-in-promise-methods`

在 `Promise.all` / `Promise.allSettled` / `Promise.race` / `Promise.any` 的数组参数里写 `await`，会先把前一个任务等完再发起下一个，彻底退化为串行执行

::: code-group

```ts [❌ 违规写法]
const [profile, notices] = await Promise.all([
  await fetchProfile(),
  await fetchNotices(),
])
```

```ts [✅ 规范写法]
const [profile, notices] = await Promise.all([
  fetchProfile(),
  fetchNotices(),
])
```

:::

### `unicorn/no-single-promise-in-promise-methods`

向 `Promise.all([task])` 这类聚合方法只传入单个元素，会产生不必要的微任务与数组包装开销

::: code-group

```ts [❌ 违规写法]
const [user] = await Promise.all([fetchUser(id)])
```

```ts [✅ 规范写法]
const user = await fetchUser(id)
```

:::

### `unicorn/no-unnecessary-await`

对明确不是 Promise/Thenable 的同步值使用 `await`，只会徒增一次微任务调度并混淆异步边界

::: code-group

```ts [❌ 违规写法]
const count = await 42
const parsed = await JSON.parse(raw)
```

```ts [✅ 规范写法]
const count = 42
const parsed = JSON.parse(raw)
```

:::

### `unicorn/no-async-promise-finally`

向 `.finally()` 传入 `async` 函数或返回 Promise 的回调，其返回值在 `finally` 中不会像 `then` 那样传递结果，却可能延迟整条链路或造成异常被覆盖

::: code-group

```ts [❌ 违规写法]
await fetchData().finally(async () => {
  await flushLogs()
})
```

```ts [✅ 规范写法]
try {
  await fetchData()
} finally {
  await flushLogs()
}
```

:::

### `unicorn/no-useless-promise-resolve-reject`

在 `async` 函数或 `.then()` / `.catch()` 回调中显式 `return Promise.resolve(x)` 或 `return Promise.reject(err)` 是多余的，直接 `return x` 或 `throw err` 语义更清晰且少一层包装

::: code-group

```ts [❌ 违规写法]
const getUser = async (id: string) => {
  if (!id) return Promise.reject(new TypeError('id 不能为空'))
  return Promise.resolve({ id })
}
```

```ts [✅ 规范写法]
const getUser = async (id: string) => {
  if (!id) throw new TypeError('id 不能为空')
  return { id }
}
```

:::

### `unicorn/no-thenable`

任何带有 `then` 方法的普通对象都会被 JavaScript 的 `Promise` 规范视作 Thenable，一旦被 `return` 进 `async` 函数或 `await`，就会触发意外的挂起劫持

::: code-group

```ts [❌ 违规写法]
export const stepBuilder = {
  then (next: () => void) {
    next()
  },
}
```

```ts [✅ 规范写法]
export const stepBuilder = {
  andThen (next: () => void) {
    next()
  },
}
```

:::

## 引用共享与运行时 Bug 防御（7 条）

这组规则针对 JavaScript 语言中极易踩中、且 TypeScript 类型系统通常不会报错的运行时陷阱

### `unicorn/no-array-fill-with-reference-type`

`new Array(3).fill([])` 或 `.fill({})` 会把**同一个对象引用**填入所有槽位，修改其中一行会同步污染全部行

::: code-group

```ts [❌ 违规写法]
const matrix = new Array(3).fill([])
matrix[0].push(1) // 实际三行都会变成 [1]！
```

```ts [✅ 规范写法]
const matrix = Array.from({ length: 3 }, () => [])
matrix[0].push(1) // 仅第一行变成 [1]
```

:::

### `unicorn/no-invalid-remove-event-listener`

`removeEventListener` 依赖严格的引用相等匹配。传入 `.bind(this)` 或内联箭头函数每次都会生成新引用，导致事件永远解绑失败并引发内存泄漏

::: code-group

```ts [❌ 违规写法]
window.removeEventListener('resize', handleResize.bind(this))
window.removeEventListener('scroll', () => onScroll())
```

```ts [✅ 规范写法]
window.removeEventListener('resize', this.boundHandleResize)
window.removeEventListener('scroll', onScroll)
```

:::

### `unicorn/no-invalid-fetch-options`

`fetch` 对 `GET` 或 `HEAD` 请求携带 `body` 在运行时会直接抛出 `TypeError`

::: code-group

```ts [❌ 违规写法]
await fetch('/api/users', { body: JSON.stringify({ page: 1 }), method: 'GET' })
```

```ts [✅ 规范写法]
await fetch('/api/users', { body: JSON.stringify({ page: 1 }), method: 'POST' })
```

:::

### `unicorn/no-instanceof-builtins`

跨 iframe、VM 上下文或 Realm 时，`value instanceof Array`、`instanceof Error` 等内置构造器检测会失效返回 `false`

::: code-group

```ts [❌ 违规写法]
const isList = input instanceof Array
const isErr = error instanceof Error
```

```ts [✅ 规范写法]
const isList = Array.isArray(input)
const isErr = Error.isError(error)
```

:::

### `unicorn/no-duplicate-set-values`

在 `new Set([...])` 字面量中写入重复值几乎必然是复制粘贴遗漏

::: code-group

```ts [❌ 违规写法]
const roles = new Set(['admin', 'editor', 'admin'])
```

```ts [✅ 规范写法]
const roles = new Set(['admin', 'editor'])
```

:::

### `unicorn/no-accidental-bitwise-operator`

把逻辑运算符 `&&` / `||` 误写为按位运算符 `&` / `|`，会导致短路求值失效和布尔结果变为数字

::: code-group

```ts [❌ 违规写法]
if (isAdmin & isActive) {
  openPanel()
}
```

```ts [✅ 规范写法]
if (isAdmin && isActive) {
  openPanel()
}
```

:::

### `unicorn/no-typeof-undefined`

使用 `x === undefined` 替代 `typeof x === 'undefined'` 更直观简洁（仅在变量本身未声明的极端场景下才需要 `typeof`，TS 项目中几乎不存在）

::: code-group

```ts [❌ 违规写法]
if (typeof option === 'undefined') {
  return defaultValue
}
```

```ts [✅ 规范写法]
if (option === undefined) {
  return defaultValue
}
```

:::

## Node.js 协议与 Buffer 安全（3 条）

### `unicorn/prefer-node-protocol`

强制所有 Node.js 内置模块使用 `node:` 协议前缀，明确区分内置模块与同名 npm 包，且兼容 Deno / Bun / Node 运行时。可通过 `unicorn: { nodeProtocol: false }` 关闭

::: code-group

```ts [❌ 违规写法]
import fs from 'fs'
import path from 'path'
```

```ts [✅ 规范写法]
import fs from 'node:fs'
import path from 'node:path'
```

:::

### `unicorn/no-new-buffer`

`new Buffer(...)` 已被废弃且存在安全隐患（传入数字时会分配未初始化的脏内存），统一改用 `Buffer.from()` 或 `Buffer.alloc()`

::: code-group

```ts [❌ 违规写法]
const buf = new Buffer('hello')
const zero = new Buffer(16)
```

```ts [✅ 规范写法]
const buf = Buffer.from('hello')
const zero = Buffer.alloc(16)
```

:::

### `unicorn/no-unsafe-buffer-conversion`

避免不安全的 `Buffer` 转换写法，显式表达编码或字节语义，防止二进制数据与 UTF-8 字符串之间静默损坏

::: code-group

```ts [❌ 违规写法]
const text = Buffer.from(bytes).toString()
```

```ts [✅ 规范写法]
const text = Buffer.from(bytes).toString('utf8')
```

:::

## 异常构造与 Error 规范（5 条）

### `unicorn/error-message`

禁止抛出没有任何描述信息的空 `Error()`，确保线上堆栈与告警日志具备最基本的排查线索

::: code-group

```ts [❌ 违规写法]
throw new Error()
```

```ts [✅ 规范写法]
throw new Error('配置文件缺少必填字段 port')
```

:::

### `unicorn/throw-new-error`

强制抛出错误时显式使用 `new`，避免遗漏 `new` 造成风格分裂（对自定义 `Error` 子类尤其重要）

::: code-group

```ts [❌ 违规写法]
throw Error('请求超时')
```

```ts [✅ 规范写法]
throw new Error('请求超时')
```

:::

### `unicorn/prefer-type-error`

在 `typeof` / `Array.isArray` 等类型守卫失败分支中，优先抛出语义更精准的 `TypeError` 而非泛化的 `Error`

::: code-group

```ts [❌ 违规写法]
if (typeof port !== 'number') {
  throw new Error('端口号必须为数字')
}
```

```ts [✅ 规范写法]
if (typeof port !== 'number') {
  throw new TypeError('端口号必须为数字')
}
```

:::

### `unicorn/prefer-optional-catch-binding`

`catch (err)` 块中未使用 `err` 时，省略多余的错误参数绑定（ES2019 标准）

::: code-group

```ts [❌ 违规写法]
try {
  return JSON.parse(raw)
} catch (unusedError) {
  return null
}
```

```ts [✅ 规范写法]
try {
  return JSON.parse(raw)
} catch {
  return null
}
```

:::

### `unicorn/no-error-property-assignment`

禁止在捕获或创建的 `Error` 实例上随意直接挂载未知动态属性，避免污染堆栈或触发只读属性异常

::: code-group

```ts [❌ 违规写法]
const err = new Error('网络异常')
err.statusCode = 502
```

```ts [✅ 规范写法]
class HttpError extends Error {
  constructor (message: string, readonly statusCode: number) {
    super(message)
  }
}

const err = new HttpError('网络异常', 502)
```

:::

## 数值、字面量与语法精简（7 条）

### `unicorn/numeric-separators-style`

受顶层 `numericSeparators` 开关控制：默认 `false` 时，将 `onlyIfContainsSeparator: true` 且 `minimumDigits: Number.MAX_SAFE_INTEGER` 传给规则，自动移除所有数字字面量中的下划线分隔符；设 `numericSeparators: true` 时关闭该规则

::: code-group

```ts [❌ 默认修复前]
const timeout = 30_000
const mask = 0xff_00
```

```ts [✅ 默认 eslint --fix 后]
const timeout = 30000
const mask = 0xff00
```

:::

### `unicorn/new-for-builtins`

统一内置构造器调用方式：对象型内置构造器（`Map`、`Set`、`Date`、`RegExp`、`Error` 等）必须用 `new`，原始值转换函数（`String`、`Number`、`Boolean`、`Symbol`、`BigInt`）禁止用 `new`

::: code-group

```ts [❌ 违规写法]
const map = Map()
const num = new Number('42')
```

```ts [✅ 规范写法]
const map = new Map()
const num = Number('42')
```

:::

### `unicorn/escape-case`

统一转义序列（如 `\x0A`、`\u00A0`）中的十六进制字母为大写，避免同一仓库大小写混用

::: code-group

```ts [❌ 违规写法]
const nbsp = '\u00a0'
```

```ts [✅ 规范写法]
const nbsp = '\u00A0'
```

:::

### `unicorn/no-zero-fractions`

移除小数点后无意义的全零后缀（如 `1.0` -> `1`），保持数字字面量整洁

::: code-group

```ts [❌ 违规写法]
const scale = 1.0
const offset = 2.50
```

```ts [✅ 规范写法]
const scale = 1
const offset = 2.5
```

:::

### `unicorn/no-useless-spread`

消除多余的展开语法（如 `[...arr]` 传给可接受迭代器的位置、或对数组字面量直接展开 `[...[a, b]]`）

::: code-group

```ts [❌ 违规写法]
const copy = [...[first, second]]
const unique = new Set([...items])
```

```ts [✅ 规范写法]
const copy = [first, second]
const unique = new Set(items)
```

:::

### `unicorn/no-useless-fallback-in-spread`

对象展开 `{ ...undefined }` 与 `{ ...null }` 本身就是安全的空操作，无需冗余写 `{ ...(opts || {}) }`

::: code-group

```ts [❌ 违规写法]
const merged = { ...base, ...(extra || {}) }
```

```ts [✅ 规范写法]
const merged = { ...base, ...extra }
```

:::

### `unicorn/no-useless-undefined`

配置为 `{ checkArguments: false }`：移除多余的 `let x = undefined` 与 `return undefined`，但不干扰需要显式传入 `undefined` 的函数调用（避免影响重载或可选必传类型参数）

::: code-group

```ts [❌ 违规写法]
let cached = undefined

function getNothing () {
  return undefined
}
```

```ts [✅ 规范写法]
let cached

function getNothing () {
  return
}
```

:::

## 控制流与导出精简（2 条）

### `unicorn/no-lonely-if`

当 `else` 块内仅包含一条 `if` 语句时，应折叠为 `else if`，减少不必要的嵌套层级

::: code-group

```ts [❌ 违规写法]
if (status === 200) {
  return 'ok'
} else {
  if (status === 404) {
    return 'not found'
  }
}
```

```ts [✅ 规范写法]
if (status === 200) {
  return 'ok'
} else if (status === 404) {
  return 'not found'
}
```

:::

### `unicorn/prefer-export-from`

配置为 `{ checkUsedVariables: false }`：对仅用于转发导出、不在当前模块使用的符号，直接使用 `export { ... } from '...'` 替代先 `import` 再 `export`

::: code-group

```ts [❌ 违规写法]
import { formatDate } from './date'
export { formatDate }
```

```ts [✅ 规范写法]
export { formatDate } from './date'
```

:::

## 安全的现代标准 API 升级（11 条）

以下规则均支持安全的语义等价替换，既降低历史 API 踩坑概率，也让代码更贴近现代 ECMAScript 标准

### `unicorn/prefer-structured-clone`

使用原生 `structuredClone()` 替代 `JSON.parse(JSON.stringify(x))`，正确保留 `Date`、`Map`、`Set`、`RegExp` 与循环引用

::: code-group

```ts [❌ 违规写法]
const cloned = JSON.parse(JSON.stringify(payload))
```

```ts [✅ 规范写法]
const cloned = structuredClone(payload)
```

:::

### `unicorn/prefer-number-properties`

使用 `Number.isNaN`、`Number.isFinite`、`Number.parseInt` 替代全局函数。尤其是全局 `isNaN('abc')` 会先隐式强转导致误判为 `true`，而 `Number.isNaN('abc')` 严格返回 `false`

::: code-group

```ts [❌ 违规写法]
const bad = isNaN(value)
const port = parseInt(rawPort, 10)
```

```ts [✅ 规范写法]
const safe = Number.isNaN(value)
const port = Number.parseInt(rawPort, 10)
```

:::

### `unicorn/prefer-date-now`

获取当前毫秒时间戳时直接使用 `Date.now()`，避免无意义地创建临时 `Date` 对象

::: code-group

```ts [❌ 违规写法]
const ts = new Date().getTime()
```

```ts [✅ 规范写法]
const ts = Date.now()
```

:::

### `unicorn/prefer-string-slice`

用行为统一的 `.slice()` 替代易混淆参数语义的 `.substr()` 与 `.substring()`

::: code-group

```ts [❌ 违规写法]
const part = text.substr(0, 4)
const tail = text.substring(4)
```

```ts [✅ 规范写法]
const part = text.slice(0, 4)
const tail = text.slice(4)
```

:::

### `unicorn/prefer-string-starts-ends-with`

用可读性更强且无正则编译开销的 `.startsWith()` / `.endsWith()` 替代锚点正则测试

::: code-group

```ts [❌ 违规写法]
const isSecure = /^https:\/\//.test(url)
const isTs = /\.ts$/.test(file)
```

```ts [✅ 规范写法]
const isSecure = url.startsWith('https://')
const isTs = file.endsWith('.ts')
```

:::

### `unicorn/prefer-string-trim-start-end`

使用标准的 `.trimStart()` / `.trimEnd()` 替代历史别名 `.trimLeft()` / `.trimRight()`

::: code-group

```ts [❌ 违规写法]
const clean = input.trimLeft().trimRight()
```

```ts [✅ 规范写法]
const clean = input.trimStart().trimEnd()
```

:::

### `unicorn/prefer-string-replace-all`

全局字面量或无动态捕获的全局正则替换优先使用 `.replaceAll()`，意图更明确且无需转义普通字符

::: code-group

```ts [❌ 违规写法]
const slug = title.replace(/ /g, '-')
```

```ts [✅ 规范写法]
const slug = title.replaceAll(' ', '-')
```

:::

### `unicorn/prefer-array-find`

只需匹配到的第一个元素时，用 `.find()` 替代 `.filter(...)[0]`，命中后立即短路停止遍历

::: code-group

```ts [❌ 违规写法]
const admin = users.filter(user => user.role === 'admin')[0]
```

```ts [✅ 规范写法]
const admin = users.find(user => user.role === 'admin')
```

:::

### `unicorn/prefer-array-flat`

使用 `.flat()` 替代手写 `[].concat(...matrix)` 展平二维数组

::: code-group

```ts [❌ 违规写法]
const flattened = [].concat(...matrix)
```

```ts [✅ 规范写法]
const flattened = matrix.flat()
```

:::

### `unicorn/prefer-array-flat-map`

将 `.map(...).flat()` 合并为单次遍历的 `.flatMap(...)`，减少一次中间数组分配

::: code-group

```ts [❌ 违规写法]
const tags = articles.map(article => article.tags).flat()
```

```ts [✅ 规范写法]
const tags = articles.flatMap(article => article.tags)
```

:::

### `unicorn/prefer-regexp-test`

当只关心是否匹配（布尔结果）而不需要提取分组信息时，优先使用 `pattern.test(str)` 而非 `str.match(pattern)`，避免分配匹配结果数组

::: code-group

```ts [❌ 违规写法]
if (email.match(/@/)) {
  sendInvite(email)
}
```

```ts [✅ 规范写法]
if (/@/.test(email)) {
  sendInvite(email)
}
```

:::

## Unicorn 可选配置项

`src/configs/unicorn.ts` 通过 `UnicornOptions` 暴露了三项实用配置，以及顶层的 `numericSeparators`：

| 选项 | 位置 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `nodeProtocol` | `unicorn.nodeProtocol` | `boolean` | `true` | 是否强制 Node 内置模块使用 `node:` 协议前缀 |
| `filenameCase` | `unicorn.filenameCase` | `FilenameCaseStyle \| FilenameCaseRule \| FilenameCaseRule[]` | 未启用 | 全局或按目录配置 `unicorn/filename-case` |
| `overrides` | `unicorn.overrides` | `Linter.RulesRecord` | `{}` | 覆盖白名单规则或额外开启其它 unicorn 规则 |
| `numericSeparators` | 顶层选项 | `boolean` | `false` | 传 `true` 允许数字下划线分隔符，关闭 `unicorn/numeric-separators-style` |

### `filenameCase` 文件名大小写配置

`filenameCase` 支持三种写法：单个风格字符串（`'camelCase' | 'kebabCase' | 'pascalCase' | 'snakeCase'`）、单条规则对象，以及按目录划分的规则数组。配置数组时，插件会依次生成 `${prefix}/filename-case-1`、`${prefix}/filename-case-2` 等独立配置块：

::: code-group

```ts [全局统一短横线命名]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  unicorn: {
    filenameCase: 'kebabCase',
  },
})
```

```ts [按目录区分命名风格]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  unicorn: {
    filenameCase: [
      {
        case: 'pascalCase',
        files: ['src/components/**/*.{tsx,vue}'],
        ignore: ['^index\\.'],
      },
      {
        cases: { camelCase: true, kebabCase: true },
        files: ['src/utils/**/*.ts'],
      },
    ],
  },
})
```

:::

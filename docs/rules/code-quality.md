# 代码质量与风格基线

`src/configs/base.ts` 是整套配置的地基。它以 `neostandard`（现代版 StandardJS 风格）为核心提供无分号、单引号与 2 空格缩进基线，并叠加了一组经过实战验证的防御性 JavaScript 规则、文件/函数规模控制、以及排版留白规范

## 基础配置块组成

`createBaseConfig` 按顺序输出以下配置块：

| 配置块名称 | 来源 | 核心职责 |
| --- | --- | --- |
| `neostandard` 系列块 | `neostandard` | 提供无分号、单引号、基础 ES 最佳实践与运行时全局变量（默认 `env: ['node']`） |
| `${prefix}/retained-rules` | `buildRetainedRules` | 核心防御性 JS 规则、`max-lines`、可选 `complexity`、以及零死角 `linterOptions` |
| `${prefix}/layout` | `@qwqo/karin` 与 `@stylistic` | `concise-guard` 单行守卫、`brace-style`（`1tbs`）与类成员空行 |
| `${prefix}/statement-padding` | `@stylistic` | 语句间逻辑分段空行（默认全局开启，可通过 `statementPadding` 控制） |

同时，`${prefix}/retained-rules` 开启了两项严格的 `linterOptions` 检查：

- `reportUnusedDisableDirectives: 'error'`：禁止残留已经不再触发任何报错的 `eslint-disable` 注释
- `reportUnusedInlineConfigs: 'error'`：禁止残留无效的行内 `/* eslint ... */` 配置注释

## 核心代码风格与排版规则

在 `neostandard` 基线之上，`src/configs/base.ts` 显式锁定了以下 `@stylistic` 与核心格式规则：

| 规则名 | 默认配置 | 作用说明 |
| --- | --- | --- |
| `@stylistic/comma-dangle` | `['error', 'always-multiline']` | 多行对象、数组、参数与导入列表必须保留尾随逗号，最小化 Git diff 噪音 |
| `@stylistic/brace-style` | `['error', '1tbs', { allowSingleLine: false }]` | 统一采用 `1tbs` 大括号风格，禁止把多语句块挤压成单行花括号 |
| `@stylistic/lines-between-class-members` | 方法前后均留空行，`exceptAfterOverload: true` | 类方法与相邻属性/方法之间强制留 1 个空行，重载签名之间除外 |
| `curly` | `['error', 'multi-line', 'consistent']` | 多行分支必须带花括号，且同一 `if / else` 链风格保持一致 |
| `@qwqo/karin/concise-guard` | `{ collapseGuards: true, maxLength: 80 }` | 将简单提前退出守卫收拢为单行（详见 [版式留白与单行守卫](/rules/layout-and-guards)） |
| `@stylistic/padding-line-between-statements` | 默认全局开启 | 变量声明、控制流与多行代码块之间自动留白（详见 [版式留白与单行守卫](/rules/layout-and-guards)） |

::: code-group

```ts [❌ 违规写法]
const payload = {
  name: 'karin',
  version: '2.0.0'
}

class Counter {
  private value = 0
  getValue () {
    return this.value
  }
  increment () {
    this.value += 1
  }
}

if (ready) { return }
```

```ts [✅ eslint --fix 后]
const payload = {
  name: 'karin',
  version: '2.0.0',
}

class Counter {
  private value = 0

  getValue () {
    return this.value
  }

  increment () {
    this.value += 1
  }
}

if (ready) return
```

:::

## 防御性 JavaScript 最佳实践

`${prefix}/retained-rules` 中保留了一组专门拦截隐蔽运行时错误的核心 ESLint 规则，全部设为 `error` 级别：

| 规则名 | 配置 | 拦截的真实问题 |
| --- | --- | --- |
| `for-direction` | `'error'` | `for` 循环计数器递增/递减方向与终止条件相反，导致死循环 |
| `no-constant-binary-expression` | `[{ checkRelationalComparisons: false }]` | 恒真/恒假二元表达式（如 `!a === b`、`[] || fallback`），放行关系比较以减少误报 |
| `no-constructor-return` | `'error'` | 构造函数中意外 `return` 非预期值，覆盖 `this` 实例 |
| `no-dupe-else-if` | `'error'` | `if / else if` 链中出现完全重复的条件分支，后者永远不可达 |
| `no-empty-static-block` | `'error'` | 遗留无内容的类 `static {}` 代码块 |
| `no-promise-executor-return` | `[{ allowVoid: false }]` | 在 `new Promise((resolve) => return ...)` 中误用 `return`，返回值会被静默丢弃 |
| `no-unsafe-optional-chaining` | `[{ disallowArithmeticOperators: false }]` | 在解构、函数调用或成员访问等不允许 `undefined` 的上下文中直接使用 `?.` |
| `no-void` | `[{ allowAsStatement: true }]` | 禁止把 `void` 当作表达式获取 `undefined`；允许作为语句 `void asyncFn()` 显式吞掉未等待 Promise |

::: code-group

```ts [❌ 隐藏的运行时缺陷]
// for-direction：i 从 0 递减永远满足 i < 10，导致死循环
for (let i = 0; i < 10; i--) {
  process(i)
}

// no-promise-executor-return：返回值不会被 Promise 接收
new Promise((resolve) => {
  return resolve(42)
})

// no-unsafe-optional-chaining：当 user 为 undefined 时直接抛 TypeError
const { name } = user?.profile

// no-void：禁止用 void 0 充当 undefined
const empty = void 0
```

```ts [✅ 防御性写法]
for (let i = 0; i < 10; i++) {
  process(i)
}

new Promise((resolve) => {
  resolve(42)
})

const name = user?.profile?.name

const empty = undefined

// 允许：作为语句显式标识忽略异步返回值
void syncAnalytics()
```

:::

## 文件规模与圈复杂度控制

为了防止单个文件膨胀为难以维护的“上帝模块”，同时避免过早用硬性复杂度阻断正常业务编写，配置采用了“文件行数默认温和预警 + 圈复杂度按需强约束”的策略：

| 选项 | 对应规则 | 默认值 | 级别 | 说明 |
| --- | --- | --- | --- | --- |
| `maxLines` | `max-lines` | `500` | `warn` | 统计有效代码行数，自动跳过空行与注释（`skipBlankLines: true, skipComments: true`）；传 `false` 关闭 |
| `complexity` | `complexity` | `false`（关闭） | 传入数字时为 `error` | 函数圈复杂度上限，适合在核心库或重构阶段显式开启 |

::: code-group

```ts [调整文件行数上限并启用圈复杂度]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  complexity: 15,
  maxLines: 400,
})
```

```ts [局部放宽大文件或生成代码]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig(
  {
    complexity: 15,
    maxLines: 500,
  },
  {
    files: ['src/generated/**/*.ts', 'src/legacy/**/*.ts'],
    rules: {
      complexity: 'off',
      'max-lines': 'off',
    },
  },
)
```

:::

## 数字分隔符默认禁用（`numericSeparators`）

为了保持数字字面量在不同脚本、日志复制、正则检索与序列化工具中的一致性，`@qwqo/eslint-plugin-karin` **默认禁用数字下划线分隔符**（将 `30_000` 自动修复为 `30000`）

该能力由 `src/configs/unicorn.ts` 中的 `unicorn/numeric-separators-style` 实现，并由顶层选项 `numericSeparators` 控制：

- 默认 `numericSeparators: false`：对 `number`、`binary`、`hexadecimal`、`octal` 统一应用 `onlyIfContainsSeparator: true` 且 `minimumDigits: Number.MAX_SAFE_INTEGER`，自动移除所有数字下划线分隔符
- 设为 `numericSeparators: true`：关闭该限制，允许在源码中使用 `30_000`、`0xff_00` 等分隔写法

::: code-group

```ts [❌ 默认自动修复前]
const TIMEOUT_MS = 30_000
const MAX_UPLOAD_SIZE = 10_485_760
const MASK = 0xff_00_ff
```

```ts [✅ eslint --fix 后]
const TIMEOUT_MS = 30000
const MAX_UPLOAD_SIZE = 10485760
const MASK = 0xff00ff
```

:::

如果团队更偏好大数字下划线分隔符，只需在顶层配置开启即可：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  numericSeparators: true,
})
```

## 运行时环境与全局变量

`base.ts` 会将 `env`（默认 `['node']`）与 `globals` 透传给 `neostandard`。在全栈或前后端混合仓库中，推荐结合顶层 `browser` 选项按目录注入浏览器全局变量，而不是把 `window` / `document` 泄漏到 Node 服务端代码里：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  browser: ['apps/web/**/*.{ts,tsx,vue}'],
  env: ['node'],
  globals: ['__APP_VERSION__'],
})
```

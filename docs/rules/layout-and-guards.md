# 排版留白与单行守卫

`src/configs/base.ts` 在 `neostandard` 的无分号、单引号基线之上，默认开启了 `@qwqo/karin/concise-guard`、`curly`、`@stylistic/brace-style`、`@stylistic/lines-between-class-members` 与 `@stylistic/padding-line-between-statements`，旨在让逻辑段落清晰可读、早退守卫利落紧凑

## 清爽单行早退守卫（`@qwqo/karin/concise-guard`）

在函数入口或循环体中，仅包含一条 `return`、`continue` 或 `break` 的前置判断如果包裹三行大括号，会拉长纵向篇幅并稀释核心逻辑。`@qwqo/karin/concise-guard`（`type: 'layout'`，`fixable: 'code'`）同时承担两项职责：

1. **早退单行折叠**（`collapseGuards` 控制，默认开启）
2. **禁止在同一行书写多条并列语句**（始终开启，不受 `collapseGuards` 关闭影响）

### 折叠安全边界条件

只有同时满足 `src/rules/conciseGuard.ts` 中全部条件时，规则才会将 `IfStatement` 自动折叠为单行 `if (<test>) <jumpStmt>`（并自动剔除末尾多余分号）：

| 边界条件 | 行为 |
| :--- | :--- |
| 不存在 `else` / `else if` 分支（`!node.alternate`） | 存在 `alternate` 时保留多行大括号 |
| 不是外层 `if` 的 `else if` 子节点（`node.parent?.type !== 'IfStatement'`） | 避免链式分支风格不一致 |
| `consequent` 为 `BlockStatement` 且仅包含 **1 条**语句 | 多条语句不折叠 |
| 唯一内部语句类型为 `ReturnStatement`、`ContinueStatement` 或 `BreakStatement` | 普通副作用调用（如 `result.push(x)`）不折叠 |
| 块内部无任何注释（`getCommentsInside(node.consequent).length === 0`） | 内联注释完整保护，不折叠 |
| 条件表达式与跳出语句均不包含换行符 `\n` | 多行条件或返回对象字面量不折叠 |
| `indentColumn + conciseText.length <= maxLength` | 包含前导缩进列宽在内超过 `maxLength`（默认 `80`）时不折叠 |

### 禁止同行多条并列语句

规则会在以下 4 类语句容器中逐对检查相邻非空语句（跳过 `EmptyStatement`）：

- `Program`
- `BlockStatement`
- `StaticBlock`
- `SwitchCase`

只要前一条语句的结束行号等于后一条语句的起始行号（`prevEndLine === currStartLine`），即刻报错：**`禁止在同一行书写多条并列语句，请拆分为独立行`**。该子检查无自动修复器，需人工拆分为多行

### 与 `curly` 及 `@stylistic/brace-style` 的协同

`src/configs/base.ts` 同时配置：

- `curly: ['error', 'multi-line', 'consistent']`：单行 `if (...) return` 合法，但跨行无大括号的悬空 `if` 会被直接拦截并修复；同一分支链中保持风格一致
- `@stylistic/brace-style: ['error', '1tbs', { allowSingleLine: false }]`：严禁 `if (cond) { doSomething() }` 这种带大括号的单行挤压块，必须展开为标准 `1tbs` 多行大括号

三者协同形成清晰边界：简单早退用无括号单行，副作用与分支块用标准多行大括号，既无冗余也不失安全

### 守卫折叠与分段留白正反例

::: code-group

```ts [❌ 修复前：冗余三行守卫且紧贴后续逻辑]
export const computeTotal = (ready: boolean, price: number): number => {
  if (!ready) {
    return 0
  }
  const tax = price * 0.1
  const total = price + tax
  return total
}
```

```ts [✅ eslint --fix 后：早退收拢、声明成组、流程留白]
export const computeTotal = (ready: boolean, price: number): number => {
  if (!ready) return 0

  const tax = price * 0.1
  const total = price + tax

  return total
}
```

:::

::: code-group

```ts [❌ 修复前：循环内守卫与单行大括号副作用块]
export const collectValidIds = (rows: Array<{ active: boolean, id: string }>): string[] => {
  const result: string[] = []
  for (const row of rows) {
    if (!row.active) {
      continue
    }
    if (row.id === 'STOP') {
      break
    }
    if (row.id.startsWith('vip_')) { result.push(row.id) }
  }
  return result
}
```

```ts [✅ eslint --fix 后]
export const collectValidIds = (rows: Array<{ active: boolean, id: string }>): string[] => {
  const result: string[] = []

  for (const row of rows) {
    if (!row.active) continue
    if (row.id === 'STOP') break

    if (row.id.startsWith('vip_')) {
      result.push(row.id)
    }
  }

  return result
}
```

:::

::: code-group

```ts [❌ 违规：同行多语句与悬空跨行无括号 if]
// @qwqo/karin/concise-guard 报错（无 autofix）
const width = 100; const height = 200

// curly 报错（可自动补全大括号）
if (width > 50)
  console.log(width)
```

```ts [✅ 规范写法]
const width = 100
const height = 200

if (width > 50) {
  console.log(width)
}
```

:::

### 规则选项与全局开关

`@qwqo/karin/concise-guard` 的 Schema 支持两个字段：

| 选项 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `collapseGuards` | `boolean` | `true` | 是否自动折叠简单早退块（为 `false` 时仅关闭折叠，同行多语句检查依然生效） |
| `maxLength` | `number`（最小 `40`） | `80` | 折叠后单行允许的最大字符宽度（含缩进） |

在 `defineConfig()` 中有 3 种常见用法：

```ts
// 1. 默认开启，最大 80 列
export default defineConfig()

// 2. 放宽单行守卫列宽上限至 100
export default defineConfig({
  conciseGuards: { maxLength: 100 },
})

// 3. 关闭自动折叠（仅保留“禁止同行多语句”）
export default defineConfig({
  conciseGuards: false,
})
```

## 语句逻辑分段空行（`@stylistic/padding-line-between-statements`）

`buildStatementPadding()` 在 `src/configs/base.ts` 中默认全局开启（配置块名 `${prefix}/statement-padding`），完整规则序列如下（后者覆盖前者）：

| 规则条目 | `blankLine` | `prev` | `next` | 语义效果 |
| :--- | :--- | :--- | :--- | :--- |
| 声明块后留白 | `always` | `['const', 'let', 'var']` | `'*'` | 变量声明与后续语句之间空 1 行 |
| 流程语句前留白 | `always` | `'*'` | `['if', 'for', 'while', 'do', 'switch', 'try', 'return', 'throw']` | 进入控制流或返回/抛出前空 1 行 |
| 流程语句后留白 | `always` | `['if', 'for', 'while', 'do', 'switch', 'try']` | `'*'` | 离开控制流块后空 1 行 |
| 连续声明紧邻 | `any` | `['const', 'let', 'var']` | `['const', 'let', 'var']` | 覆盖首条，允许连续声明紧凑成组 |
| 连续守卫紧邻 | `any` | `'if'` | `'if'` | 覆盖前后规则，允许连续单行 `if` 排成守卫墙 |
| 多行块后留白 | `always` | `'multiline-block-like'` | `'*'` | 任何多行块结束后强制空 1 行（重新覆盖上面的 `any`） |
| 多行块前留白 | `always` | `'*'` | `'multiline-block-like'` | 任何多行块开始前强制空 1 行 |

这个“先宽后严、再特例豁免、最后对多行块兜底”的顺序非常精妙：

- 连续的单行 `if (...) return` 可以紧凑排成守卫墙；
- 只要其中某个 `if` 是多行块，就会触发 `multiline-block-like` 强制前后留白

::: code-group

```ts [❌ 修复前]
export const sendNotice = (token: string, disabled: boolean, count: number): string => {
  if (!token) {
    return 'missing-token'
  }
  if (disabled) {
    return 'disabled'
  }
  if (count <= 0) {
    return 'empty'
  }
  const prefix = token.slice(0, 6)
  const label = `${prefix}:${count}`
  return label
}
```

```ts [✅ eslint --fix 后：守卫墙、声明组与返回各司其职]
export const sendNotice = (token: string, disabled: boolean, count: number): string => {
  if (!token) return 'missing-token'
  if (disabled) return 'disabled'
  if (count <= 0) return 'empty'

  const prefix = token.slice(0, 6)
  const label = `${prefix}:${count}`

  return label
}
```

:::

### 按需关闭或限定目录

`statementPadding` 支持 `boolean | string[]`：

```ts
// 关闭语句分段空行
export default defineConfig({
  statementPadding: false,
})

// 仅在新增核心目录强制执行，存量目录渐进迁移
export default defineConfig({
  statementPadding: ['src/core/**/*.ts', 'src/services/**/*.ts'],
})
```

## 类成员空行与数字字面量风格

除守卫与分段空行外，`src/configs/base.ts` 与 `src/configs/unicorn.ts` 还默认约束了两项排版细节：

- **类方法前后留白（`@stylistic/lines-between-class-members`）**：字段之间可紧凑排列，但任何方法（含 `constructor`）与前后成员之间必须空 1 行，`exceptAfterOverload: true` 自动豁免重载签名之间紧邻
- **尾逗号（`@stylistic/comma-dangle`）**：默认 `always-multiline`，多行对象、数组与参数列表统一保留尾逗号，减少 git diff 噪音
- **禁止数字下划线分隔符（`unicorn/numeric-separators-style`）**：当 `numericSeparators` 为默认 `false` 时，禁止 `30_000`、`0xff_ff` 等下划线写法并自动修复为完整数字；推荐时间换算等场景使用 `30 * 1000` 表达语义

# 代码结构排序与分工策略

`@qwqo/eslint-plugin-karin` 在 `src/configs/perfectionist.ts` 中基于 `eslint-plugin-perfectionist` 的 `recommended-natural` 预设建立自然字母序（Natural Sort）基线，同时将模块级的 `import` / `export` 排序完全移交给插件内置的 [`@qwqo/karin/smart-imports`](/rules/smart-imports) 与 `@qwqo/karin/smart-exports`

这种分工既消除了类、接口、联合类型、枚举等声明内部无意义的人工排列差异，又避免了传统 `perfectionist` 导入排序规则与金字塔美学、多行沉底压阵及 `TS1363` 类型合并保护之间的冲突

## 规则生效范围与配置块

`createPerfectionistConfig` 会生成两个扁平配置块，当 `options.vue` 开启时同步覆盖 `.vue` 单文件组件：

| 配置块名称 | 匹配文件 | 职责 |
| --- | --- | --- |
| `${prefix}/perfectionist` | `JS_TS_FILES`（启用 `vue` 时追加 `VUE_FILES`） | 挂载 `perfectionistConfigs['recommended-natural']`，关闭导入/导出相关规则，按 `sortObjects` 开关控制对象键排序 |
| `${prefix}/smart-order` | `JS_TS_FILES`（启用 `vue` 时追加 `VUE_FILES`） | 启用 `@qwqo/karin/smart-imports` 与 `@qwqo/karin/smart-exports`，传入 `internalPattern`（默认 `['^@/', '^~/']`） |

## 与智能金字塔规则的清晰分工

`perfectionist` 的 `recommended-natural` 原本包含 22 条规则。为了彻底杜绝双规则打架，`src/configs/perfectionist.ts` 显式关闭了其中的 4 条模块导入导出规则，并将 `sort-objects` 设为默认关闭的可选项：

| Perfectionist 规则 | 默认状态 | 接管方 / 开关 | 原因说明 |
| --- | --- | --- | --- |
| `perfectionist/sort-imports` | `off` | `@qwqo/karin/smart-imports` | 统一采用三段正金字塔 + 副作用置顶保序 + 多行沉底 |
| `perfectionist/sort-named-imports` | `off` | `@qwqo/karin/smart-imports` | 同源导入合并去重时自动按自然序重排，并规避 `TS1363` |
| `perfectionist/sort-exports` | `off` | `@qwqo/karin/smart-exports` | 按值导出与类型导出智能分组，保持导出面整齐 |
| `perfectionist/sort-named-exports` | `off` | `@qwqo/karin/smart-exports` | 统一处理具名重导出内部顺序与去重 |
| `perfectionist/sort-objects` | `off` | `sortObjects: true` | 对象字面量键常承载业务展示顺序或协议字段顺序，默认不强排 |

::: tip 什么是 Natural Sort（自然排序）？
与纯字典序（ASCII 序）不同，自然排序能正确理解数字大小与大小写：`item2` 会排在 `item10` 前面，而非 `item10` 排在 `item2` 前面。这在配置项、枚举码、路由段与版本字段中尤为符合人类直觉
:::

## 默认开启的 17 条结构排序规则

除上述 5 条被关闭或设为可选的规则外，其余 17 条 `recommended-natural` 规则均默认开启，按场景分为四类：

### TypeScript 类型与接口结构

| 规则名 | 作用对象 |
| --- | --- |
| `perfectionist/sort-interfaces` | `interface` 接口属性与方法签名 |
| `perfectionist/sort-object-types` | `type` 对象类型字面量成员 |
| `perfectionist/sort-union-types` | 联合类型（`A \| B \| C`）成员 |
| `perfectionist/sort-intersection-types` | 交叉类型（`A & B & C`）成员 |
| `perfectionist/sort-heritage-clauses` | `extends` / `implements` 继承列表 |
| `perfectionist/sort-enums` | `enum` 枚举成员 |

::: code-group

```ts [❌ 修复前]
export interface UserProfile {
  role: 'user' | 'admin' | 'guest'
  id: string
  bio?: string
  email: string
}

export type RequestPayload = {
  timeout: number
  headers: Record<string, string>
  body?: unknown
}

export enum HttpStatus {
  NotFound = 404,
  BadRequest = 400,
  Ok = 200,
}

export class UserService extends BaseService implements Serializable, Auditable {}
```

```ts [✅ eslint --fix 后]
export interface UserProfile {
  bio?: string
  email: string
  id: string
  role: 'admin' | 'guest' | 'user'
}

export type RequestPayload = {
  body?: unknown
  headers: Record<string, string>
  timeout: number
}

export enum HttpStatus {
  BadRequest = 400,
  NotFound = 404,
  Ok = 200,
}

export class UserService extends BaseService implements Auditable, Serializable {}
```

:::

::: tip 枚举与数字取值注意
对于显式赋值的枚举（如状态码），排序不会改变运行时值；但如果使用**隐式自增枚举**（未显式赋值 `= 0`），自动重排可能改变成员数值，因此推荐为对外枚举显式声明字面量值，或在确有顺序语义的枚举上局部关闭 `perfectionist/sort-enums`
:::

### 类、模块与声明组织

| 规则名 | 作用对象 |
| --- | --- |
| `perfectionist/sort-classes` | 类内部静态属性、实例属性、构造函数与方法的分组排序 |
| `perfectionist/sort-modules` | 模块顶层声明（类型、枚举、类、函数、常量等）顺序 |
| `perfectionist/sort-decorators` | 类与成员上的装饰器顺序 |
| `perfectionist/sort-variable-declarations` | 单条 `let` / `const` / `var` 中多个并列声明的顺序 |

::: code-group

```ts [❌ 修复前]
class ApiClient {
  public request () {}
  private readonly baseUrl: string

  constructor (baseUrl: string) {
    this.baseUrl = baseUrl
  }
}

let z = 1, a = 2
```

```ts [✅ eslint --fix 后]
class ApiClient {
  private readonly baseUrl: string

  constructor (baseUrl: string) {
    this.baseUrl = baseUrl
  }

  public request () {}
}

let a = 2, z = 1
```

:::

### JSX 属性排序

| 规则名 | 作用对象 |
| --- | --- |
| `perfectionist/sort-jsx-props` | React / JSX / TSX 组件标签上的 Props 顺序 |

::: code-group

```tsx [❌ 修复前]
export const UserAvatar = () => (
  <Avatar
    size="large"
    alt="用户头像"
    src="/avatar.png"
    onClick={handlePreview}
  />
)
```

```tsx [✅ eslint --fix 后]
export const UserAvatar = () => (
  <Avatar
    alt="用户头像"
    onClick={handlePreview}
    size="large"
    src="/avatar.png"
  />
)
```

:::

### 集合、分支与模块属性

| 规则名 | 作用对象 |
| --- | --- |
| `perfectionist/sort-array-includes` | `.includes(...)` 链式或字面量数组中的元素顺序 |
| `perfectionist/sort-maps` | `new Map([...])` 静态条目键顺序 |
| `perfectionist/sort-sets` | `new Set([...])` 静态元素顺序 |
| `perfectionist/sort-switch-case` | `switch` 中的 `case` 分支顺序 |
| `perfectionist/sort-import-attributes` | `import ... with { ... }` 导入属性键顺序 |
| `perfectionist/sort-export-attributes` | `export ... with { ... }` 导出属性键顺序 |

::: code-group

```ts [❌ 修复前]
const ALLOWED_ROLES = new Set(['viewer', 'admin', 'editor'])

const isWeekend = ['Sunday', 'Saturday'].includes(day)

const STATUS_LABELS = new Map([
  ['pending', '待处理'],
  ['done', '已完成'],
  ['active', '进行中'],
])
```

```ts [✅ eslint --fix 后]
const ALLOWED_ROLES = new Set(['admin', 'editor', 'viewer'])

const isWeekend = ['Saturday', 'Sunday'].includes(day)

const STATUS_LABELS = new Map([
  ['active', '进行中'],
  ['done', '已完成'],
  ['pending', '待处理'],
])
```

:::

## 按需开启对象键排序（`sortObjects`）

默认情况下 `perfectionist/sort-objects` 处于关闭状态，避免打乱菜单配置、表单字段定义、表格列顺序或测试用例构造等具有天然阅读顺序的对象

如果你正在编写配置字典、错误码表或翻译 JSON 映射，可以在顶层开启 `sortObjects: true`，或仅对指定目录生效：

::: code-group

```ts [全局开启]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  sortObjects: true,
})
```

```ts [仅对指定目录开启]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig(
  {
    sortObjects: false,
  },
  {
    files: ['src/constants/**/*.ts', 'src/i18n/**/*.ts'],
    rules: {
      'perfectionist/sort-objects': 'error',
    },
  },
)
```

:::

## 局部覆盖与自定义策略

如果个别模块对声明顺序有强业务语义（例如按依赖或执行阶段组织的 `switch` / `enum` / 类方法），推荐在扁平配置中使用 `files` 精准放宽，而不是全局关闭整套排序：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig(
  {},
  {
    files: ['src/protocols/**/*.ts'],
    rules: {
      'perfectionist/sort-enums': 'off',
      'perfectionist/sort-switch-case': 'off',
    },
  },
)
```

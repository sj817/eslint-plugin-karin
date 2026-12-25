# 规则体系总览

`@qwqo/eslint-plugin-karin` 并非简单堆砌社区插件的 `recommended` 全量集，而是通过 `defineConfig()` 工厂按**执行层**与**关注点**编排的一套扁平化（Flat Config）规则体系。内置 3 条自研 AST 规则（`smart-imports`、`smart-exports`、`concise-guard`），并精选整合 `neostandard`、`@stylistic`、`eslint-plugin-import-x`、`eslint-plugin-perfectionist`、`eslint-plugin-unicorn` 与 `@typescript-eslint` 的高价值规则

## 分层执行架构

在 `src/index.ts` 的 `defineConfig()` 中，所有配置块按固定顺序展开并串联生效；后续配置块可以对前面配置的规则进行覆盖，用户传入的 `...userConfigs` 永远位于末尾，拥有最高优先级：

| 顺序 | 构建器 | 配置块名称前缀示例 | 核心职责 |
| :--- | :--- | :--- | :--- |
| 忽略层 | `createIgnoresConfig` | `karin/ignores` | 过滤构建产物、缓存与临时目录，可选 `ignoreRootConfigs` |
| 基础与排版层 | `createBaseConfig` | `neostandard`、`karin/retained-rules`、`karin/layout`、`karin/statement-padding` | 无分号与单引号基线、核心错误拦截、`@qwqo/karin/concise-guard`、大括号风格、类成员空行与语句分段空行 |
| 导入校验层 | `createImportsConfig` | `karin/imports-recommended`、`karin/imports-typescript`、`karin/import-resolver` | 基于 `eslint-plugin-import-x` 与 `eslint-import-resolver-typescript` 校验模块解析与路径别名（关闭 `import-x/no-duplicates`，同源合并统一交由 `smart-imports`） |
| 排序与金字塔层 | `createPerfectionistConfig` | `karin/perfectionist`、`karin/smart-order` | 保留 `perfectionist` 的类/类型自然排序，关闭其导入导出排序并启用 `@qwqo/karin/smart-imports` 与 `@qwqo/karin/smart-exports` |
| 现代 JS 层 | `createUnicornConfig` | `karin/unicorn`、`karin/filename-case` | 精选 40+ 条低误报 Unicorn 白名单规则，涵盖异步防坑、异常规范、现代 API 与数字字面量风格 |
| TypeScript 层 | `createTypeScriptConfig` | `karin/class-members`、`karin/project-service`、`karin/typed`、`karin/type-tests` | 类成员修饰符顺序、`projectService` 类型感知规则与 `**/*.test-d.ts` 测试文件豁免 |
| 环境与框架层 | `createBrowserConfig`、`createReactConfig`、`createVueConfig` | 按需启用 | 浏览器全局变量、React / React Hooks 与 Vue 3 单文件组件支持 |
| 导出边界层 | `createStrictExportsConfig` | `karin/strict-exports` | 按需禁止 `export default` 与 `export *` 通配重导出 |
| 格式化协调层 | `createPrettierConfig` | 按需启用 | 集成 Prettier 并自动关闭与之冲突的排版规则 |
| 用户覆盖层 | `...userConfigs` | 自定义 | 项目专属规则覆写与局部豁免 |

## 内置自定义规则插件

`src/rules/plugin.ts` 将三条自研 AST 规则封装为共享插件对象 `karinRulesPlugin`（插件名 `@qwqo/eslint-plugin-karin`，在配置规则中注册的命名空间为 `@qwqo/karin`）：

- `@qwqo/karin/smart-imports`：三段式金字塔导入排序与同源自动合并，支持副作用置顶保序与多行沉底
- `@qwqo/karin/smart-exports`：两段式金字塔重导出排序与同源自动合并，聚焦值导出与类型导出分层
- `@qwqo/karin/concise-guard`：将符合安全边界的简单早退守卫块折叠为单行语句，并禁止在同一行书写多条并列语句

三条规则均注册在 `plugin.rules` 并以具名导出暴露（`smartImportsRule`、`smartExportsRule`、`conciseGuardRule`），既可随 `defineConfig()` 自动启用，也支持在其他扁平配置中按单条规则单独引入

## 默认开启与按需开启矩阵

以下选项均源自 `src/types.ts` 中的 `KarinEslintOptions` 与各配置构建器的默认参数：

| 规则模块 / 能力 | 对应选项 | 默认状态 | 生效范围 / 行为说明 |
| :--- | :--- | :--- | :--- |
| 智能导入金字塔 | `internalPattern` | 默认开启 | 匹配 `JS_TS_FILES`（启用 Vue 时含 `VUE_FILES`）；默认别名正则 `['^@/', '^~/']` |
| 智能重导出金字塔 | `internalPattern` | 默认开启 | 与 `smart-imports` 共享 `internalPattern`，统一作用于连续重导出块 |
| 清爽单行守卫 | `conciseGuards` | 默认开启 | 默认折叠阈值 `maxLength: 80`；传 `false` 仅关闭折叠，同行多语句禁令保持开启 |
| 语句逻辑分段空行 | `statementPadding` | 默认开启 | 默认全局开启；传 `false` 关闭，传路径数组仅作用于指定目录 |
| TypeScript 与类型感知 | `typescript` | 默认开启 | 默认开启 `projectService` 与 6 条精选类型感知规则；可设 `typeAware: false` 降级 |
| Unicorn 精选白名单 | `unicorn` | 默认开启 | 默认强制 `node:` 协议（`nodeProtocol: true`）；传 `false` 关闭整组规则 |
| 单文件最大行数 | `maxLines` | 默认 `500` | 级别为 `warn`，跳过空行与注释；传 `false` 关闭 |
| 函数圈复杂度 | `complexity` | 默认关闭 | 默认 `false` 不限制，传入数字则开启 `error` 级别检查 |
| 数字下划线分隔符 | `numericSeparators` | 默认 `false` | 默认禁止 `30_000` 并自动修复为 `30000`；传 `true` 允许下划线 |
| 对象属性排序 | `sortObjects` | 默认 `false` | 默认关闭 `perfectionist/sort-objects`；传 `true` 开启 `error` |
| 严格具名导出 | `strictExports` | 默认 `false` | 开启后禁止 `export default` 与 `export *`，默认豁免 `*.config.*`、`*.d.ts`、`*.vue` |
| 浏览器环境 | `browser` | 默认关闭 | 传 `true` 全局注入，或传路径数组局部注入 |
| React 规则集 | `react` | 默认关闭 | 作用于 `**/*.{jsx,tsx}` |
| Vue 3 规则集 | `vue` | 默认关闭 | 作用于 `**/*.vue`，默认 `typeAware: false` |
| Prettier 集成 | `prettier` | 默认关闭 | 启用后自动接入内置 Prettier 选项并避让冲突规则 |

## 自动修复能力地图

不同规则在 `eslint --fix` 下的修复能力存在本质差异，团队接入 CI 或编辑器保存格式化时可参考下表预期：

| 自动修复级别 | 典型规则 | 修复行为 |
| :--- | :--- | :--- |
| 完全自动修复（安全） | `@qwqo/karin/smart-imports`、`@qwqo/karin/smart-exports` | 同源合并、去重、自然排序、金字塔重排、多行沉底、自适应 CRLF/LF |
| 完全自动修复（安全） | `@qwqo/karin/concise-guard`（仅早退折叠部分） | 满足无 `else`、无内联注释、单行 ≤ `maxLength` 时自动收拢为 `if (...) return / continue / break` |
| 完全自动修复（安全） | `@stylistic/padding-line-between-statements`、`@stylistic/brace-style`、`@stylistic/lines-between-class-members`、`@stylistic/comma-dangle`、`curly` | 自动增删分段空行、统一 `1tbs` 大括号、补齐类方法留白与多行尾逗号 |
| 完全自动修复（安全） | `@typescript-eslint/prefer-readonly`、`unicorn/prefer-node-protocol`、`unicorn/numeric-separators-style` | 自动补齐 `readonly`、补齐 `node:` 前缀、去除数字下划线分隔符 |
| 仅报错需人工介入 | `@qwqo/karin/concise-guard`（同行多语句检查） | 定位同行并列语句并报错，需人工拆分为独立行 |
| 仅报错需人工介入 | `@typescript-eslint/no-floating-promises`、`@typescript-eslint/require-array-sort-compare`、`@typescript-eslint/prefer-promise-reject-errors`、`@typescript-eslint/no-implied-eval`、`@typescript-eslint/no-unused-private-class-members` | 涉及运行时控制流与业务意图，需开发者决定 `await`、`void` 或比较器逻辑 |
| 仅报错需人工介入 | `import-x/no-default-export`、`ExportAllDeclaration`（`strictExports`） | 涉及对外公共导出 API 设计，需人工改为具名导出 |
| 仅报错 / 警告提示 | `max-lines`、`complexity` | 提示文件或函数膨胀，需结合业务职责拆分模块 |

## 静态预设与快速索引

除工厂函数 `defineConfig()` 外，`src/index.ts` 还通过 `plugin.configs` 导出了 5 组开箱即用的静态预设：

- `recommended`：`defineConfig()`
- `library`：`defineConfig({ strictExports: true })`
- `react`：`defineConfig({ browser: true, react: true })`
- `vue`：`defineConfig({ browser: true, vue: true })`
- `prettier`：`defineConfig({ prettier: true })`

## 各规则集文档导航

全部规则页与侧边栏保持一致，按 7 大分组拆分为独立文档，便于按单条规则快速查阅与检索

### 内置自研 AST 规则

| 规则 / 文档 | 覆盖范围 |
| :--- | :--- |
| [smart-imports](/rules/smart-imports) | `@qwqo/karin/smart-imports` 三段正金字塔导入排序、同源合并、TS1363 防护与多行沉底 |
| [smart-exports](/rules/smart-exports) | `@qwqo/karin/smart-exports` 两段正金字塔重导出排序、同源合并与 Barrel 入口实战 |
| [concise-guard](/rules/concise-guard) | `@qwqo/karin/concise-guard` 简单早退单行折叠与同行多语句禁令 |

### 基础语法与格式风格

| 规则 / 文档 | 覆盖范围 |
| :--- | :--- |
| [quotes 单引号](/rules/quotes) | 统一字符串引号为单引号，减少无谓转义与风格分裂 |
| [semi 无分号](/rules/semi) | 遵循 neostandard 无分号风格并自动清理多余分号 |
| [indent 缩进](/rules/indent) | 统一 2 空格缩进与多行表达式对齐规范 |
| [comma-dangle](/rules/comma-dangle) | 多行结构强制尾随逗号，优化 Git diff |
| [brace-style](/rules/brace-style) | 统一 `1tbs` 大括号风格与单行块限制 |
| [curly 花括号](/rules/curly) | 控制流花括号一致性约束与单行早退协同 |
| [padding-line-between-statements](/rules/padding-line-between-statements) | 语句间逻辑分段空行规范与 `statementPadding` 开关 |
| [lines-between-class-members](/rules/lines-between-class-members) | 类方法与字段间的空行留白规范 |
| [object-curly-spacing](/rules/object-curly-spacing) | 对象字面量与解构大括号内侧空格规范 |
| [space-before-function-paren](/rules/space-before-function-paren) | 函数声明与表达式括号前空格风格 |
| [numeric-separators-style](/rules/numeric-separators) | 数字字面量下划线分隔符控制与 `numericSeparators` 开关 |

### 代码质量与防御性约束

| 规则 / 文档 | 覆盖范围 |
| :--- | :--- |
| [max-lines](/rules/max-lines) | 单文件最大有效代码行数预警（默认 `500`，跳过空行与注释） |
| [complexity](/rules/complexity) | 按需开启的函数圈复杂度上限检查 |
| [for-direction](/rules/for-direction) | 拦截方向错误导致死循环或永不执行的 `for` 循环 |
| [no-constant-binary-expression](/rules/no-constant-binary-expression) | 拦截运算结果恒定不变的可疑二元表达式 |
| [no-constructor-return](/rules/no-constructor-return) | 禁止在类构造函数中意外返回非预期值 |
| [no-dupe-else-if](/rules/no-dupe-else-if) | 拦截重复或不可达的 `else if` 条件分支 |
| [no-promise-executor-return](/rules/no-promise-executor-return) | 禁止在 `new Promise` 执行器内直接返回值 |
| [no-unsafe-optional-chaining](/rules/no-unsafe-optional-chaining) | 防止在不安全上下文中直接解引用可选链结果 |
| [no-void](/rules/no-void) | 限制 `void` 运算符使用并兼容异步显式忽略场景 |

### TypeScript 与类型感知

| 规则 / 文档 | 覆盖范围 |
| :--- | :--- |
| [member-ordering](/rules/ts-member-ordering) | 类成员按可见性与静态性统一排序 |
| [no-floating-promises](/rules/ts-no-floating-promises) | 拦截未处理或未等待的悬空 Promise |
| [no-implied-eval](/rules/ts-no-implied-eval) | 禁止 `setTimeout` 等 API 的隐式字符串代码求值 |
| [no-unused-private-class-members](/rules/ts-no-unused-private-class-members) | 检测未使用的类私有成员 |
| [prefer-promise-reject-errors](/rules/ts-prefer-promise-reject-errors) | 强制 Promise 拒绝原因使用 `Error` 实例 |
| [prefer-readonly](/rules/ts-prefer-readonly) | 对未重新赋值的私有字段自动补齐 `readonly` |
| [require-array-sort-compare](/rules/ts-require-array-sort-compare) | 强制数组 `.sort()` 提供显式比较函数 |

### 模块导入与导出边界

| 规则 / 文档 | 覆盖范围 |
| :--- | :--- |
| [import-x/no-unresolved](/rules/import-no-unresolved) | 校验模块导入路径是否可正确解析 |
| [import-x/named](/rules/import-named) | 校验具名导入在目标模块中是否存在 |
| [import-x/namespace](/rules/import-namespace) | 校验命名空间成员访问的有效性 |
| [import-x/export](/rules/import-export) | 拦截冲突的重复导出与无效默认导出 |
| [import-x/no-default-export](/rules/import-no-default-export) | 严格具名导出模式下禁止 `export default` |
| [no-export-all](/rules/no-export-all) | 严格具名导出模式下禁止 `export *` 通配重导出 |

### 结构声明自然排序

| 规则 / 文档 | 覆盖范围 |
| :--- | :--- |
| [sort-interfaces](/rules/sort-interfaces) | 按自然字母序排列 TypeScript `interface` 成员 |
| [sort-object-types](/rules/sort-object-types) | 按自然字母序排列对象类型字面量成员 |
| [sort-union-types](/rules/sort-union-types) | 按分组与自然序排列联合类型成员 |
| [sort-enums](/rules/sort-enums) | 枚举成员自然排序规范 |
| [sort-classes](/rules/sort-classes) | 类成员自然排序与修饰符规则协同 |
| [sort-objects](/rules/sort-objects) | 按需开启的对象字面量属性排序（`sortObjects`） |

### Unicorn 现代防坑精选

| 规则 / 文档 | 覆盖范围 |
| :--- | :--- |
| [prefer-node-protocol](/rules/unicorn-prefer-node-protocol) | 强制 Node.js 内置模块使用 `node:` 前缀与 `unicorn.nodeProtocol` 开关 |
| [filename-case](/rules/unicorn-filename-case) | 按需开启的文件名大小写约束，支持字符串 / 单对象 / 分目录数组 |
| [no-await-in-promise-methods](/rules/unicorn-no-await-in-promise-methods) | 防止 `Promise.all([await a(), await b()])` 退化为串行执行 |
| [no-array-fill-with-reference-type](/rules/unicorn-no-array-fill-with-reference-type) | 防止 `new Array(3).fill({})` 导致多槽位共享同一引用 |
| [no-invalid-remove-event-listener](/rules/unicorn-no-invalid-remove-event-listener) | 防止匿名函数或 `.bind()` 造成事件监听解绑失败与内存泄漏 |
| [no-new-buffer](/rules/unicorn-no-new-buffer) | 禁止废弃不安全的 `new Buffer()`，迁移至 `Buffer.from` / `Buffer.alloc` |
| [error-message](/rules/unicorn-error-message) | 强制构造 `Error` 时传入非空且有意义的错误消息 |
| [throw-new-error](/rules/unicorn-throw-new-error) | 强制抛出内置异常时显式使用 `new Error(...)` |
| [prefer-structured-clone](/rules/unicorn-prefer-structured-clone) | 优先使用原生 `structuredClone()` 替代 `JSON.parse(JSON.stringify(...))` |
| [Unicorn 41 条全量索引](/rules/unicorn) | Unicorn 白名单全部 41 条规则的完整分类速查 |

### 历史综合参考页

- [排版留白与单行守卫](/rules/layout-and-guards)
- [TypeScript 与类型感知总览](/rules/typescript)
- [导出边界与模块解析总览](/rules/exports-and-imports)
- [结构排序 perfectionist 总览](/rules/sorting)
- [代码质量与复杂度控制总览](/rules/code-quality)

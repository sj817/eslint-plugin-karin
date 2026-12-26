# 配置参数手册

`defineConfig(options, ...userConfigs)` 是本包的主入口函数。第一个参数 `options` 为 `KarinEslintOptions` 预设配置对象，后续参数 `...userConfigs` 会作为标准的 ESLint `Linter.Config[]` 覆盖层追加在配置链最末尾

## 内部配置链执行顺序

`defineConfig` 按以下固定顺序拼接各个独立配置块，后加载的块可以覆盖先加载的规则：

1. `createIgnoresConfig` — 忽略目录与构建缓存
2. `createBaseConfig` — `neostandard` 基线、核心保留规则、单行守卫、布局与语句空行
3. `createImportsConfig` — `import-x` 推荐规则与 TypeScript 路径解析器
4. `createPerfectionistConfig` — `perfectionist` 自然排序、`smart-imports` 与 `smart-exports`
5. `createUnicornConfig` — Unicorn 精选白名单规则与文件名大小写规范
6. `createTypeScriptConfig` — 类成员排序与 `projectService` 类型感知规则
7. `createBrowserConfig` — 浏览器全局变量注入
8. `createReactConfig` — `@eslint-react` 与 `react-hooks` 规则集
9. `createVueConfig` — Vue 3 SFC 解析与模板规范
10. `createStrictExportsConfig` — 严格具名导出限制
11. `createPrettierConfig` — `eslint-config-prettier` 冲突屏蔽与 Prettier 格式化
12. `...userConfigs` — 你传入的自定义覆盖配置块

## 总览速查表

下表列出 `KarinEslintOptions` 的全部 19 个顶层选项（严格对应 `src/types.ts`）：

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `browser` | `boolean \| string[]` | `false` | 传 `true` 全局注入浏览器全局变量；传路径数组则仅作用于指定前端子目录 |
| `complexity` | `false \| number` | `false` | 函数圈复杂度上限，传入数字则开启 `error` 级别检查 |
| `conciseGuards` | `boolean \| ConciseGuardOptions` | `true` | 是否将简单的提前退出块（如 `if (!ready) { return }`）自动精简为单行守卫 |
| `env` | `NeostandardOptions['env']` | `['node']` | 运行时环境列表，透传给 `neostandard` |
| `globals` | `NeostandardOptions['globals']` | `undefined` | 额外声明的全局变量列表，透传给 `neostandard` |
| `ignoreRootConfigs` | `boolean` | `false` | 是否忽略仓库根目录下的零散配置文件（始终保留 `eslint.config.*` 参与自检） |
| `ignores` | `string[]` | `[]` | 在默认 20 条忽略列表基础上追加的忽略路径模式 |
| `internalPattern` | `string[]` | `['^@/', '^~/']` | 导入与重导出排序中归为 `internal` 分组的包名或路径别名正则 |
| `maxLines` | `false \| number` | `500` | 单文件最大有效代码行数（跳过空行与注释，警告级别），传 `false` 关闭 |
| `numericSeparators` | `boolean` | `false` | 是否允许数字字面量使用下划线分隔符（如 `30_000`），默认自动修复为完整数字 |
| `prefix` | `string` | `'karin'` | 配置块名称前缀，用于在 Config Inspector 中标识规则来源 |
| `prettier` | `boolean \| PrettierOptions` | `false` | 是否启用内置 Prettier 格式化并自动关闭冲突的排版规则 |
| `react` | `boolean \| ReactOptions` | `false` | 是否启用 React 与 React Hooks 规则集 |
| `sortObjects` | `boolean` | `false` | 是否开启 `perfectionist/sort-objects` 对象字面量属性排序 |
| `statementPadding` | `boolean \| string[]` | `true` | 语句间逻辑分段空行规范，传 `false` 关闭，传路径数组仅作用于指定目录 |
| `strictExports` | `boolean \| StrictExportsOptions` | `false` | 是否启用严格具名导出模式（禁止 `export default` 与 `export *`） |
| `typescript` | `boolean \| TypeScriptOptions` | `true` | TypeScript 语法、导入解析与类型感知配置 |
| `unicorn` | `boolean \| UnicornOptions` | `true` | Unicorn 精选高价值白名单规则配置（含 40 条基础规则与数字分隔符规则） |
| `vue` | `boolean \| VueOptions` | `false` | 是否启用 Vue 3 单文件组件规则集 |

## 选项详细说明与子结构

### 基础环境与忽略路径

默认内置的 `DEFAULT_IGNORES` 已覆盖 20 类常见产物、缓存与临时目录：

```ts
[
  '**/node_modules/**',
  '**/dist/**',
  '**/build/**',
  '**/out/**',
  '**/target/**',
  '**/coverage/**',
  '**/.turbo/**',
  '**/.cache/**',
  '**/.next/**',
  '**/.nuxt/**',
  '**/.output/**',
  '**/.vercel/**',
  '**/.svelte-kit/**',
  '**/.vitepress/cache/**',
  '**/.vitepress/dist/**',
  '**/*.min.js',
  'temp/**',
  'logs/**',
  'data/**',
  'lib/**',
]
```

当 `ignoreRootConfigs: true` 时，还会额外追加：

```ts
[
  '*.{js,mjs,cjs,ts,mts,cts}',
  '!eslint.config.{js,mjs,cjs,ts,mts,cts}',
]
```

全栈 Monorepo 中建议将 `browser`、`statementPadding` 等选项限定到具体子目录：

```js
// @ts-check
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  browser: ['apps/web/**/*.{ts,tsx,vue}'],
  env: ['node'],
  globals: ['__APP_VERSION__'],
  ignoreRootConfigs: true,
  ignores: ['**/generated/**'],
  prefix: 'acme',
})
```

### 代码风格与质量阈值

`conciseGuards`、`statementPadding`、`numericSeparators`、`sortObjects`、`maxLines` 与 `complexity` 用于精细控制日常可读性与体积红线。其中 `conciseGuards` 支持对象形式 `ConciseGuardOptions`：

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `maxLength` | `number` | `80` | 收拢后单行允许的最大字符长度（含缩进） |

```js
// @ts-check
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  complexity: 15,
  conciseGuards: {
    maxLength: 100,
  },
  internalPattern: ['^@/', '^~/', '^@acme/'],
  maxLines: 400,
  numericSeparators: true,
  sortObjects: true,
  statementPadding: true,
})
```

### `TypeScriptOptions`

通过 `typescript` 传入 `false` 可完全关闭 TS 支持，或传入对象做精细化定制：

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `allowDefaultProject` | `string[]` | `undefined` | 未纳入 `tsconfig` 但交给默认项目做类型检查的零散脚本列表 |
| `overrides` | `Linter.RulesRecord` | `undefined` | 自定义 `@typescript-eslint/*` 规则覆盖 |
| `projects` | `string \| string[]` | `undefined` | 传给 `eslint-import-resolver-typescript` 的 `tsconfig` 路径或路径列表 |
| `tsconfigRootDir` | `string` | `process.cwd()` | `tsconfig` 解析根目录 |
| `typeAware` | `boolean` | `true` | 是否开启基于 `projectService` 的类型感知规则 |
| `typeAwareIgnores` | `string[]` | `undefined` | 豁免类型感知检查（自动跳过 `projectService` 与全部 typed 规则）的文件模式列表 |

```js
// @ts-check
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  typescript: {
    allowDefaultProject: ['scripts/*.ts', 'docs/.vitepress/*.mts'],
    overrides: {
      '@typescript-eslint/prefer-readonly': 'off',
    },
    projects: ['tsconfig.json', 'apps/*/tsconfig.json', 'packages/*/tsconfig.json'],
    tsconfigRootDir: import.meta.dirname,
    typeAware: true,
    typeAwareIgnores: ['**/*.config.{ts,mts,cts}', '**/e2e/**'],
  },
})
```

::: tip 关于类型测试文件
对于 `**/*.test-d.ts` 类型测试文件，配置块 `karin/type-tests` 已默认关闭 `@typescript-eslint/no-floating-promises`
:::

### `VueOptions`

通过 `vue: true` 或 `VueOptions` 对象启用 Vue 3 SFC 规则集：

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `blockOrder` | `Array<string \| string[]>` | `[['script', 'template'], 'style']` | 顶层标签排列顺序 |
| `browser` | `boolean` | `true` | 是否自动为 `.vue` 文件注入浏览器全局变量 |
| `files` | `string[]` | `['**/*.vue']` | 生效的文件匹配模式 |
| `multiWordComponentNames` | `boolean` | `false` | 是否强制组件名为多单词（默认关闭以兼容 `App.vue` 与路由页 `index.vue`） |
| `overrides` | `Linter.RulesRecord` | `undefined` | 自定义 `vue/*` 规则覆盖 |
| `typeAware` | `boolean` | `false` | 是否对 `.vue` 文件启用基于 `tsconfig` 的类型感知检查 |

```js
// @ts-check
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  vue: {
    blockOrder: ['script', 'template', 'style'],
    browser: true,
    files: ['apps/portal/**/*.vue'],
    multiWordComponentNames: false,
    overrides: {
      'vue/no-v-html': 'off',
    },
    typeAware: false,
  },
})
```

### `ReactOptions`

通过 `react: true` 或 `ReactOptions` 对象启用 `@eslint-react` 与 `react-hooks` 规则集：

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `files` | `string[]` | `['**/*.{jsx,tsx}']` | 生效的文件匹配模式 |
| `overrides` | `Linter.RulesRecord` | `undefined` | 自定义 React 规则覆盖 |

```js
// @ts-check
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  browser: true,
  react: {
    files: ['apps/admin/**/*.{jsx,tsx}'],
    overrides: {
      '@eslint-react/dom-no-script-url': 'error',
    },
  },
})
```

::: warning 注意
`reactOpts.overrides` 仅合入 `${prefix}/react` 配置块；如需覆盖 `react-hooks/exhaustive-deps` 等 Hooks 规则，请在 `defineConfig` 的第二个参数 `userConfigs` 中覆盖
:::

### `UnicornOptions`

通过 `unicorn: false` 可关闭 Unicorn，或通过 `UnicornOptions` 调整协议前缀、文件名大小写和规则覆盖：

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `filenameCase` | `FilenameCaseStyle \| FilenameCaseRule \| FilenameCaseRule[]` | `undefined` | 全局或分目录的文件名大小写规范 |
| `nodeProtocol` | `boolean` | `true` | 是否强制 Node 内置模块使用 `node:` 协议前缀 |
| `overrides` | `Linter.RulesRecord` | `undefined` | 自定义 `unicorn/*` 规则覆盖 |

`FilenameCaseStyle` 可选值为 `'camelCase' | 'kebabCase' | 'pascalCase' | 'snakeCase'`。`FilenameCaseRule` 支持以下字段：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `case` | `FilenameCaseStyle` | 单一命名风格 |
| `cases` | `FilenameCaseMultiple` | 多种允许的命名风格（`camelCase` / `kebabCase` / `pascalCase` / `snakeCase`） |
| `files` | `string[]` | 生效的文件匹配模式（未传时默认匹配 `JS_TS_FILES`） |
| `ignore` | `string[]` | 忽略的文件名正则字符串列表 |

```js
// @ts-check
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  unicorn: {
    filenameCase: [
      { case: 'camelCase', files: ['packages/core/src/**/*.ts'] },
      {
        cases: { kebabCase: true, pascalCase: true },
        files: ['apps/web/src/components/**/*.tsx'],
      },
    ],
    nodeProtocol: true,
    overrides: {
      'unicorn/prefer-ternary': 'off',
    },
  },
})
```

### `StrictExportsOptions`

通过 `strictExports: true` 或 `StrictExportsOptions` 启用严格具名导出模式（禁止 `export default` 与 `export *`）：

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `extraRestrictedSyntax` | `RestrictedSyntaxEntry[]` | `undefined` | 追加的自定义 AST 语法限制条目（每项含 `selector` 与 `message`） |
| `files` | `string[]` | `JS_TS_FILES` | 生效的文件匹配模式 |
| `ignores` | `string[]` | `CONFIG_FILE_IGNORES` | 豁免默认导出限制的文件模式（默认豁免 `**/*.config.{js,mjs,cjs,ts,mts,cts}`、`**/*.d.ts`、`**/*.vue`） |

```js
// @ts-check
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  strictExports: {
    extraRestrictedSyntax: [
      {
        message: '禁止使用 TS enum，请改用 as const 字面量对象',
        selector: 'TSEnumDeclaration',
      },
    ],
    files: ['packages/*/src/**/*.ts'],
    ignores: ['**/*.config.ts', 'packages/sdk/src/legacy.ts'],
  },
})
```

### `PrettierOptions`

通过 `prettier: true` 或 `PrettierOptions` 启用内置 Prettier 并屏蔽冲突的排版规则：

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `files` | `string[]` | `JS_TS_FILES`（启用 Vue 时追加 `VUE_FILES`） | 生效的文件匹配模式 |
| `options` | `PrettierConfig` | `DEFAULT_PRETTIER_OPTIONS` | 覆盖内置默认 Prettier 格式选项 |
| `usePrettierrc` | `boolean` | `false` | 是否读取项目本地 `.prettierrc` 文件 |

更深入的模式对比与共享配置写法请查看[双排版模式与 Prettier 协同](./prettier)

## 组合配置示例

以下是一份适合多端全栈 Monorepo 的典型配置：

```js
// @ts-check
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig(
  {
    browser: ['apps/web/**/*.{ts,tsx,vue}'],
    internalPattern: ['^@/', '^@acme/'],
    prettier: true,
    react: {
      files: ['apps/admin/**/*.{jsx,tsx}'],
    },
    strictExports: {
      files: ['packages/*/src/**/*.ts'],
    },
    typescript: {
      allowDefaultProject: ['scripts/*.ts'],
      projects: ['tsconfig.json', 'apps/*/tsconfig.json', 'packages/*/tsconfig.json'],
      tsconfigRootDir: import.meta.dirname,
    },
    vue: {
      files: ['apps/web/**/*.vue'],
    },
  },
  {
    files: ['scripts/**/*.ts'],
    name: 'project/scripts',
    rules: {
      'max-lines': 'off',
    },
  },
)
```

## 导出 API 一览

除了默认入口 `defineConfig` 外，主入口 `@qwqo/eslint-plugin-karin` 还导出以下成员：

### 配置工厂与别名

| 导出名称 | 说明 |
| --- | --- |
| `defineConfig`（含 `default` 导出） | 生成完整扁平化配置数组的主工厂函数 |
| `karin` | `defineConfig` 的语义化别名 |
| `plugin` | 标准 `ESLint.Plugin` 对象，内置 `rules`（`concise-guard`、`smart-exports`、`smart-imports`）与 `configs` 静态预设（`recommended`、`library`、`prettier`、`react`、`vue`） |

### 独立模块构建器

当你希望按需组合或局部引入某一层规则时，可以直接调用对应的 `create*Config` 函数（均接受 `KarinEslintOptions` 并返回 `Linter.Config[]`）：

| 构建器 | 职责 |
| --- | --- |
| `createIgnoresConfig` | 默认忽略与根目录配置忽略 |
| `createBaseConfig` | `neostandard` 基线、保留规则、布局与语句空行 |
| `createImportsConfig` | `import-x` 推荐规则与 TS 路径解析器 |
| `createPerfectionistConfig` | `perfectionist` 自然排序、`smart-imports` 与 `smart-exports` |
| `createUnicornConfig` | Unicorn 精选白名单规则与文件名大小写 |
| `createTypeScriptConfig` | 类成员排序与 `projectService` 类型感知规则 |
| `createBrowserConfig` | 浏览器全局变量注入 |
| `createReactConfig` | React 与 React Hooks 规则 |
| `createVueConfig` | Vue 3 SFC 解析与模板规则 |
| `createStrictExportsConfig` | 严格具名导出与自定义 AST 禁令 |
| `createPrettierConfig` | `eslint-config-prettier` 兼容屏蔽与 Prettier 格式化 |

### 内置规则、Prettier 与常量导出

- **内置规则对象**：`conciseGuardRule`、`smartExportsRule`、`smartImportsRule`
- **Prettier 辅助**（同时也可从 `@qwqo/eslint-plugin-karin/prettier` 子路径零开销导入）：`DEFAULT_PRETTIER_OPTIONS`、`definePrettierConfig`
- **通用常量**：`DEFAULT_IGNORES`、`DEFAULT_INTERNAL_PATTERN`、`JS_TS_FILES`、`JSX_TSX_FILES`、`TS_FILES`、`TYPE_TEST_FILES`、`VUE_FILES`

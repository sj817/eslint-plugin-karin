# 全栈多包 Monorepo 分层治理实战

在一个真实的现代大型 Monorepo 中，往往同时存在 **Node.js 服务端包、共享纯工具/SDK 包、React 管理后台、Vue 3 门户站点、协议定义包以及历史遗留目录**

借助 `@qwqo/eslint-plugin-karin` 的 `defineConfig(options, ...userConfigs)` 双段式签名，你可以把全部通用规则收拢进主选项对象，而在仓库根目录的 `eslint.config.ts` 中仅声明本项目的目录拓扑、多 `tsconfig.json` 映射与差异化覆盖块

## 完整多包工作区配置模板

以下配置直接引用自仓库 `examples/monorepo/eslint.config.ts`：

<<< @/../examples/monorepo/eslint.config.ts

## 关键分层治理策略

### 全局忽略与根目录脚本处理

`src/configs/ignores.ts` 会自动合并三层忽略规则：

- `DEFAULT_IGNORES`：内置忽略 `**/node_modules/**`、`**/dist/**`、`**/build/**`、`**/out/**`、`**/target/**`、`**/coverage/**`、`**/.turbo/**`、`**/.cache/**`、`**/.next/**`、`**/.nuxt/**`、`**/.output/**`、`**/.vercel/**`、`**/.svelte-kit/**`、`**/.vitepress/cache/**`、`**/.vitepress/dist/**`、`**/*.min.js`、`temp/**`、`logs/**`、`data/**`、`lib/**`
- `ignoreRootConfigs: true`：额外追加 `ROOT_CONFIG_IGNORES`（忽略根目录 `*.{js,mjs,cjs,ts,mts,cts}`，但通过 `!eslint.config.{js,mjs,cjs,ts,mts,cts}` 保留 ESLint 配置自身参与自检）
- `ignores`：追加项目专属忽略目录，例如 `['apps/legacy/**']`

### 前后端混合与共享 UI 包环境隔离

保持默认 `env: ['node']`，仅通过 `browser: string[]` 为前端应用与共享 UI 包注入浏览器全局变量，避免服务端包误用 DOM 全局变量：

```ts
export default defineConfig({
  browser: ['apps/web/**/*.{ts,tsx,vue}', 'packages/ui/**/*.{ts,tsx,vue}'],
  react: {
    files: ['apps/admin/**/*.{jsx,tsx}'],
  },
  vue: {
    files: ['apps/web/**/*.vue'],
  },
})
```

如果 `apps/admin` 也需要浏览器 DOM 全局变量，记得把 `apps/admin/**/*.{ts,tsx}` 一并加入 `browser` 数组。更多隔离细节可参阅 [Node 与浏览器运行时隔离](/frameworks/node-and-browser)

### 内部工作区包别名归组（`internalPattern`）

默认 `DEFAULT_INTERNAL_PATTERN` 为 `['^@/', '^~/']`。在 Monorepo 中传入组织作用域正则（如 `['^@acme/']` 或 `['^@karin/']`）后，`@qwqo/karin/smart-imports` 会把所有跨子包导入与相对路径统一归入项目内部代码分组，与 npm 第三方依赖清晰划界：

```ts
export default defineConfig({
  internalPattern: ['^@acme/'],
})
```

### 多 `tsconfig.json` 解析、未纳管文件豁免与大仓内存调优

当各应用和子包分别维护独立的 `tsconfig.json` 时，通过 `typescript.projects` 告知 `eslint-import-resolver-typescript` 所有项目配置路径，并配合 `typescript.tsconfigRootDir: import.meta.dirname` 确保从任意子目录运行都能正确解析

对于未纳入任何 `tsconfig.json` 的配置脚本、E2E 测试或类型补丁文件，推荐使用 `typescript.typeAwareIgnores` 一键豁免类型感知检查（内部自动跳过 `projectService` 与全部 typed 规则，且不受 `allowDefaultProject` 最多 8 个文件、不支持 `**` 的限制）：

```ts
export default defineConfig({
  typescript: {
    projects: ['tsconfig.json', 'apps/*/tsconfig.json', 'packages/*/tsconfig.json'],
    tsconfigRootDir: import.meta.dirname,
    typeAwareIgnores: ['**/*.config.{ts,mts,cts}', '**/e2e/**', '**/scripts/**', '**/env.d.ts'],
  },
})
```

> [!TIP]
> 当 Monorepo 包含数十份 `tsconfig.json` 且全仓单进程运行 `eslint .` 时，常驻 `projectService` 可能触及 Node.js 默认 4 GB 堆内存上限。建议按子包拆分运行、通过 `node --max-old-space-size=8192 ./node_modules/eslint/bin/eslint.js .` 提升内存上限，或在仅需快速校验的场景下权衡关闭 `typescript: { typeAware: false }`

### 共享 SDK 包严格具名导出与分目录命名规范

基础库与 SDK 包通常需要稳定的具名导出契约（禁止 `export default` 与 `export *`），而业务应用页面与配置文件应当豁免。同时也可以借助 `unicorn.filenameCase` 为共享包限定文件名风格：

```ts
export default defineConfig({
  statementPadding: ['packages/shared/**/*.ts'],
  strictExports: {
    files: ['packages/**/*.ts'],
  },
  unicorn: {
    filenameCase: [
      { case: 'camelCase', files: ['packages/shared/src/**/*.ts'] },
    ],
  },
})
```

> [!NOTE]
> `strictExports` 默认豁免 `CONFIG_FILE_IGNORES`（`**/*.config.{js,mjs,cjs,ts,mts,cts}`、`**/*.d.ts`、`**/*.vue`）。如需额外豁免入口文件，可传入 `strictExports.ignores`

### 子包差异化规则覆盖

对于需要对接外部蛇形命名 JSON 协议的子包（例如 `packages/protocol/src/**/*.ts`），直接在 `defineConfig` 第二个参数中追加局部覆盖配置块即可，不会影响仓库其余目录：

```ts
export default defineConfig(
  {
    internalPattern: ['^@acme/'],
  },
  {
    files: ['packages/protocol/src/**/*.ts'],
    name: 'acme/protocol-snake-case',
    rules: {
      camelcase: 'off',
    },
  },
)
```

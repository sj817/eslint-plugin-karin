# 迁移与故障排查

本指南面向从旧版 `.eslintrc.*`、传统多插件拼装方案升级到 `@qwqo/eslint-plugin-karin` 的项目，提供平滑迁移步骤、存量老项目渐进接入策略与高频报错速查清单

## 从旧版 `.eslintrc` 或多插件拼装迁移

### 清理旧配置文件与冗余依赖

1. 删除项目根目录及子包中的 `.eslintrc`、`.eslintrc.js`、`.eslintrc.json`、`.eslintrc.yml` 与 `.eslintignore`
2. 卸载不再需要单独维护的插件与解析器（本包已内置以下依赖）：
   - `neostandard`
   - `eslint-plugin-import-x`、`eslint-import-resolver-typescript`
   - `eslint-plugin-perfectionist`
   - `eslint-plugin-unicorn`
   - `eslint-plugin-vue`、`vue-eslint-parser`
   - `@eslint-react/eslint-plugin`、`eslint-plugin-react-hooks`
   - `eslint-config-prettier`、`eslint-plugin-prettier`、`prettier`
   - `globals`
3. 安装新版预设包：`pnpm add -D @qwqo/eslint-plugin-karin`（若尚未升级 ESLint，确保 `eslint >= 9.10.0`）

### 配置写法对照

| 旧版 `.eslintrc` 概念 | `@qwqo/eslint-plugin-karin` Flat Config 对应项 |
| --- | --- |
| `.eslintignore` | `ignores` 选项（内置 20 条默认忽略路径） |
| `env: { browser: true }` | `browser: true` 或 `browser: ['apps/web/**']` |
| `env: { node: true }` | 默认已为 `env: ['node']` |
| `globals: { ... }` | `globals` 选项 |
| `extends: ['plugin:vue/vue3-recommended']` | `vue: true` |
| `extends: ['plugin:react-hooks/recommended']` | `react: true` |
| `extends: ['plugin:prettier/recommended']` | `prettier: true` |
| `parserOptions.project` | `typescript: { tsconfigRootDir, allowDefaultProject }`（默认使用 `projectService`） |
| `overrides: [{ files, rules }]` | 在 `defineConfig(options, { files, name, rules })` 后续参数中追加 |

### 执行一次基线自动修复

迁移配置完成后，先运行一次全量修复，再仔细审查 `git diff`：

```bash
pnpm run lint:fix
```

建议将「迁移 ESLint 配置并执行自动修复」单独提交为一个 commit，避免与业务功能改动混在一起

## 存量老项目渐进式接入

面对历史包袱较重的存量仓库，不必追求第一天就全部拉满。推荐先关掉部分高侵入或耗时选项，再分目录逐步收敛：

```js
// @ts-check
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig(
  {
    // 暂不自动收拢旧代码里的三行早退块
    conciseGuards: false,
    // 仅对新增或核心目录开启逻辑分段空行
    statementPadding: ['packages/core/**/*.ts'],
    // 先关闭基于 tsconfig 的类型感知检查，后续再按模块开启
    typescript: {
      typeAware: false,
    },
  },
  {
    // 对历史遗留目录做局部降级
    files: ['src/legacy/**/*.{ts,js}'],
    name: 'project/legacy-relax',
    rules: {
      'max-lines': 'off',
      'unicorn/prefer-string-replace-all': 'off',
    },
  },
)
```

后续重构推进时，只需按以下顺序逐步放开即可：

1. 修复错误级别规则并通过 CI
2. 逐步开启 `typescript: { typeAware: true }`
3. 开启 `conciseGuards: true` 并扩大 `statementPadding` 范围
4. 视团队需要开启 `strictExports: true` 或 `prettier: true`

## 常见报错排查清单

### `Parsing error: ... was not found by the project service`

**原因**：`typescript.typeAware` 默认为 `true`，会启用 `@typescript-eslint` 的 `projectService`。当某些零散 `.ts` / `.mts` 脚本（如 `scripts/*.ts` 或 `docs/.vitepress/config.mts`）没有被任何 `tsconfig.json` 的 `include` 覆盖时，解析器会报错

**解决方式**：少量零散脚本可加入 `allowDefaultProject`；若涉及整批未入 `tsconfig` 的目录（如 `e2e/**`、`scripts/**`、各子包 `*.config.ts`、`env.d.ts`），推荐使用 `typeAwareIgnores` 自动跳过 `projectService` 与全部 typed 规则（仍保留全部语法级规则）：

```js
export default defineConfig({
  ignoreRootConfigs: true,
  typescript: {
    tsconfigRootDir: import.meta.dirname,
    typeAwareIgnores: ['**/*.config.{ts,mts,cts}', '**/e2e/**', '**/scripts/**', '**/env.d.ts'],
  },
})
```

### 多包 Monorepo 中找不到 `tsconfig.json` 或路径别名报错

**原因**：`tsconfigRootDir` 默认取 `process.cwd()`。当从仓库根目录或编辑器子目录启动 ESLint 时，相对路径解析可能失配

**解决方式**：显式传入 `tsconfigRootDir: import.meta.dirname` 并通过 `projects` 指定所有子包 `tsconfig.json`：

```js
export default defineConfig({
  typescript: {
    projects: ['tsconfig.json', 'apps/*/tsconfig.json', 'packages/*/tsconfig.json'],
    tsconfigRootDir: import.meta.dirname,
  },
})
```

### Windows 下大量 `Delete ␍`（CRLF / LF）报错

**原因**：本包内置 Prettier 默认使用 `endOfLine: 'lf'`。在 Windows 环境下，如果 Git 开启了 `core.autocrlf=true`，检出的文件会带有 `\r\n` 换行符

**解决方式**：推荐在仓库根目录添加 `.gitattributes` 统一换行符为 LF：

```text
* text=auto eol=lf
```

或临时在 Prettier 选项中放宽换行符检查：

```js
export default defineConfig({
  prettier: {
    options: {
      endOfLine: 'auto',
    },
  },
})
```

### Vue 3 宏（`defineProps` / `defineEmits`）报 `no-undef`

**原因**：旧配置或自定义覆盖可能未正确启用 `vue: true`，或覆盖了 `vue` 块的 `no-undef` 设置

**解决方式**：确认已开启 `vue: true`。`createVueConfig` 会自动使用 `vue-eslint-parser` 并在启用 TypeScript 时将 `.vue` 的 `no-undef` 关闭。同时注意：若你需要对 `.vue` 开启 `vue: { typeAware: true }`，请确保项目 `tsconfig.json` 的 `include` 已包含 `**/*.vue`

### `pnpm.overrides` 强制升级 `brace-expansion` 导致 ESLint 启动崩溃

**原因**：上游 `eslint-plugin-import-x` 当前仍依赖 `minimatch@9`（依赖 `brace-expansion@^2`，使用默认导入 `import expand from 'brace-expansion'`），而 `eslint@10` 与 `eslint-plugin-unicorn@81` 使用 `brace-expansion@^5`（移除了默认导出）。若宿主仓库为修复 CVE 在 `pnpm.overrides` 中写入跨主版本的 `"brace-expansion@<5.0.6": ">=5.0.6"`，会破坏 `minimatch@9`

**解决方式**：在 `pnpm.overrides` 中按主版本区间分别锁定安全版本，避免跨主版本覆写：

```json
{
  "pnpm": {
    "overrides": {
      "brace-expansion@>=1.0.0 <2.0.0": "^1.1.12",
      "brace-expansion@>=2.0.0 <3.0.0": "^2.0.2",
      "brace-expansion@>=5.0.0 <6.0.0": "^5.0.6"
    }
  }
}
```

### 迁移后自定义 `max-lines` 告警数量上升

**原因**：开启 `statementPadding: true` 后，控制流与变量声明块之间会自动补充约 10%~15% 的逻辑空行。本包内置的 `maxLines` 已默认开启 `skipBlankLines: true` 与 `skipComments: true`，不会受空行影响；但若项目此前覆盖了自定义 `max-lines` 且未设置 `skipBlankLines: true`，行数统计会随之增加

**解决方式**：优先使用顶层 `maxLines` 选项（如 `maxLines: 500`），或确保自定义 `max-lines` 同步配置 `skipBlankLines: true`

### 规则覆盖没有生效

**原因**：Flat Config 后加载的配置块会覆盖先加载的配置块；或 `files` 匹配模式未覆盖目标文件；或覆盖了错误的插件前缀（如本包 React 规则使用 `@eslint-react/*` 而不是 `react/*`）

**解决方式**：

1. 把自定义覆盖配置放在 `defineConfig(options, userConfig)` 的第二个参数中，确保它处于配置链最末尾
2. 运行 `npx @eslint/config-inspector` 检查目标文件实际命中的配置块顺序与规则名

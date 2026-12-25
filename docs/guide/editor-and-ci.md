# 编辑器集成与 CI

将 `@qwqo/eslint-plugin-karin` 接入编辑器保存动作、可视化调试器、Git 提交钩子与持续集成流水线，可以把代码规范检查彻底自动化

## 编辑器保存自动修复

保存文件时自动执行 `source.fixAll.eslint`，即可一键完成导入/重导出金字塔排序、单行守卫收拢、逻辑分段空行与代码格式修复

### VS Code 与 Cursor

在仓库根目录创建 `.vscode/settings.json`：

::: code-group

```json [默认 @stylistic 极速模式]
{
  "editor.tabSize": 2,
  "editor.detectIndentation": false,
  "editor.formatOnSave": false,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  },
  "eslint.useFlatConfig": true,
  "eslint.validate": [
    "javascript",
    "javascriptreact",
    "typescript",
    "typescriptreact",
    "vue"
  ]
}
```

```json [开启 prettier: true 模式]
{
  "editor.tabSize": 2,
  "editor.detectIndentation": false,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  },
  "eslint.useFlatConfig": true,
  "eslint.validate": [
    "javascript",
    "javascriptreact",
    "typescript",
    "typescriptreact",
    "vue"
  ]
}
```

:::

::: tip 避免重复格式化
默认模式下请保持 `"editor.formatOnSave": false`，让 ESLint 全权负责代码格式化；开启 `prettier: true` 模式并配合 `prettier.config.mjs` 时，ESLint 与 Prettier 插件使用同一份配置，保存不会相互覆盖
:::

### WebStorm / IntelliJ IDEA

1. 打开 **Settings → Languages & Frameworks → JavaScript → Code Quality Tools → ESLint**
2. 选择 **Automatic ESLint configuration**（或手动指向项目 `node_modules/eslint`）
3. 勾选 **Run eslint --fix on save**
4. 在 **Settings → Editor → Code Style** 中确认制表符与缩进设置为 **2 空格**；如启用了 `prettier: true`，同时在 **Prettier** 设置中勾选自动运行

## ESLint 10 原生 TS Config Flag

如果你使用 `eslint.config.ts` 且运行在 ESLint 10 + Node.js 22.18+ / 24 环境中，可以通过开启 `unstable_native_nodejs_ts_config` Flag 让 ESLint 直接加载 TypeScript 配置文件，**无需安装 `jiti`**：

::: code-group

```bash [CLI 命令行]
eslint . --flag unstable_native_nodejs_ts_config
```

```json [package.json scripts]
{
  "scripts": {
    "lint": "eslint . --flag unstable_native_nodejs_ts_config",
    "lint:fix": "eslint . --flag unstable_native_nodejs_ts_config --fix"
  }
}
```

```json [.vscode/settings.json]
{
  "eslint.options": {
    "flags": ["unstable_native_nodejs_ts_config"]
  }
}
```

:::

::: warning 注意
该 Flag 目前仍带有 `unstable_` 前缀。如果团队成员存在 Node.js 20.x 或 ESLint 9 环境，最稳妥的跨版本方案仍然是直接采用 `eslint.config.mjs`（搭配顶部 `// @ts-check`）
:::

## 使用 ESLint Config Inspector 可视化排错

`@qwqo/eslint-plugin-karin` 为生成的每一个配置块都赋予了语义化名称（默认以 `karin/` 为前缀，可通过 `prefix` 选项自定义），例如：

- `karin/ignores`、`karin/retained-rules`、`karin/layout`、`karin/statement-padding`
- `karin/imports-recommended`、`karin/imports-typescript`、`karin/import-resolver`
- `karin/perfectionist`、`karin/smart-order`、`karin/unicorn`
- `karin/class-members`、`karin/project-service`、`karin/typed`、`karin/type-tests`
- `karin/browser`、`karin/react`、`karin/react-hooks`、`karin/vue`
- `karin/strict-exports`、`karin/prettier-compat`、`karin/prettier`

在仓库根目录执行以下命令即可启动交互式配置检查面板，查看任意文件最终命中的规则来源与覆盖顺序：

```bash
npx @eslint/config-inspector
```

## Git Hooks（`lint-staged`）

结合 `husky` 或 `simple-git-hooks` 与 `lint-staged`，可以在每次提交前仅检查暂存区文件，兼顾速度与规范约束：

```bash
pnpm add -D simple-git-hooks lint-staged
```

在 `package.json` 中添加：

```json
{
  "simple-git-hooks": {
    "pre-commit": "pnpm exec lint-staged"
  },
  "lint-staged": {
    "*.{js,mjs,cjs,jsx,ts,mts,cts,tsx,vue}": [
      "eslint --fix"
    ]
  }
}
```

如果启用了 `prettier: true` 并配置了 `prettier.config.mjs`，也可以让非 JS/TS 文件一并经过 Prettier 处理：

```json
{
  "lint-staged": {
    "*.{js,mjs,cjs,jsx,ts,mts,cts,tsx,vue}": [
      "eslint --fix"
    ],
    "*.{json,md,css,scss,yaml,yml,html}": [
      "prettier --write"
    ]
  }
}
```

## GitHub Actions 流水线

在 `.github/workflows/lint.yml` 中配置只读校验任务，避免 CI 上自动修改代码而掩盖问题：

```yaml
name: Lint

on:
  push:
    branches: [main]
  pull_request:

jobs:
  eslint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: 10

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm

      - run: pnpm install --frozen-lockfile
      - run: pnpm run lint
```

::: tip CI 性能提示
如果你在大型 Monorepo 中开启了 `typescript.typeAware`（默认 `true`），CI 上的 ESLint 需要执行完整的 TypeScript 类型分析，请确保步骤中已安装完整依赖且 `tsconfig.json` 范围正确，避免把构建产物或测试缓存纳入检查
:::

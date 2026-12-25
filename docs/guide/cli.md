# 一键初始化 CLI

`@qwqo/eslint-plugin-karin` 内置零依赖初始化命令，可自动探测当前项目的 `package.json`、`tsconfig.json` 与 Prettier 配置，一键生成即插即用的 `eslint.config.mjs`

## 快速运行

::: code-group

```bash [pnpm]
pnpm dlx @qwqo/eslint-plugin-karin
```

```bash [npm]
npx @qwqo/eslint-plugin-karin
```

:::

## 常用参数

| 参数 | 说明 |
| --- | --- |
| `--dry-run` | 仅在终端预览将要生成的文件内容，不写入磁盘 |
| `--force` | 强制覆盖当前目录下已存在的 `eslint.config.mjs` |
| `--vscode` | 同步生成或合并 `.vscode/settings.json`，开启保存自动修复与 Flat Config 支持 |
| `-h, --help` | 打印命令行帮助信息 |

## 自动探测逻辑

- 检测到 `vue` / `nuxt` / `vitepress` 时自动开启 `vue: true` 与 `browser: true`
- 检测到 `react` / `next` 时自动开启 `react: true` 与 `browser: true`
- 检测到 `prettier` 或本地 Prettier 配置文件时自动开启 `prettier: true`
- 未检测到 `tsconfig.json` 与 `typescript` 依赖时自动写入 `typescript: false`

## 给 AI Agent 的提示词模板

点击代码块右上角复制按钮，直接发给 Claude Code、Cursor、Codex 或 Antigravity 等编程代理即可自动完成接入与迁移

::: code-group

```text [新项目一键接入]
请帮我为当前项目接入 `@qwqo/eslint-plugin-karin`：
1. 根据仓库锁文件（pnpm-lock.yaml / package-lock.json / yarn.lock / bun.lock*）自动识别包管理器，后续所有安装与执行命令一律使用对应包管理器
2. 确认已安装 eslint（>= 9.10.0），安装 `@qwqo/eslint-plugin-karin` 为开发依赖（不要覆写已有 typescript 版本）
3. 使用对应包管理器的 dlx/npx 运行 `@qwqo/eslint-plugin-karin --vscode` 生成 `eslint.config.mjs` 与防冲突 `.vscode/settings.json`
4. 根据项目实际路径别名补充 `internalPattern`，如为 Monorepo 补充 `typescript.projects` 与前端目录 `browser` 隔离
5. 在 package.json 添加 `lint` 与 `lint:fix` 脚本并验证运行
```

```text [老项目平滑迁移]
请帮我把当前项目的旧 ESLint 配置平滑迁移到 `@qwqo/eslint-plugin-karin`：
1. 根据仓库锁文件（pnpm-lock.yaml / package-lock.json / yarn.lock / bun.lock*）自动识别包管理器，全程使用对应包管理器命令
2. 移除旧版 .eslintrc* 与已被内置的冗余插件依赖（neostandard、import-x、perfectionist、unicorn、vue、react-hooks、prettier 等）
3. 安装 `@qwqo/eslint-plugin-karin` 并创建带 `// @ts-check` 的 `eslint.config.mjs`
4. 根据技术栈开启对应选项（vue / react / prettier / strictExports / internalPattern / typescript.projects）
5. 通过对应包管理器的 dlx/npx 运行 `@qwqo/eslint-plugin-karin --vscode --dry-run` 参考推荐配置，更新 `.vscode/settings.json`，确保 `editor.formatOnSave: false`、`source.fixAll.eslint: "explicit"`、`source.organizeImports: "never"` 避免自动保存打架
6. 先运行 lint 脚本输出全仓检查汇总，确认无误后再决定是否执行 `--fix`
```

:::

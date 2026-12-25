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

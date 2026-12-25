# `.gitignore` 智能分组 `karin-gitignore/smart-gitignore`

| 规则 ID | 来源 | 默认级别 | 自动修复 | 关联配置项 |
| --- | --- | --- | --- | --- |
| `karin-gitignore/smart-gitignore` | 插件内置 Custom Language | 默认关闭（开启后 `error`） | 是（`--fix`） | `gitignoreLint` |

## 规则说明

基于 ESLint v9/v10 原生 Custom Language API 零依赖实现，默认关闭（`gitignoreLint: false`）。开启后会自动将 `**/.gitignore` 按 6 大语义分组整理、去重并自然排序，同时确保 `!` 反选条目始终位于所属分组末尾，避免 Git 忽略失效：

- `# Dependencies`：`node_modules/`、`.pnp*`、`.yarn/` 等
- `# Build & Output`：`dist/`、`build/`、`out/`、`coverage/`、`.next/`、`.vitepress/dist` 等
- `# Environment & Secrets`：`.env*`、`*.pem`、`*.key` 等
- `# Logs & Temp`：`logs/`、`*.log`、`temp/`、`.cache/`、`.eslintcache` 等
- `# Editor & OS`：`.vscode/`、`.idea/`、`.DS_Store`、`Thumbs.db` 等
- `# Other`：其余项目自定义忽略项

## 正反例对比

::: code-group

```text [❌ 修复前：杂乱穿插且存在重复项]
.DS_Store
dist/
!.env.example
node_modules/
.env
dist/
!.vscode/settings.json
.vscode/*
```

```text [✅ eslint --fix 后：语义分组、去重且 ! 反选置后]
# Dependencies
node_modules/

# Build & Output
dist/

# Environment & Secrets
.env
!.env.example

# Editor & OS
.DS_Store
.vscode/*
!.vscode/settings.json
```

:::

## 自定义与覆写

```js
// eslint.config.mjs
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  gitignoreLint: true,
})
```

如果不希望自动生成 `# Dependencies` 等分组标题注释，可关闭 `headers`：

```js
// eslint.config.mjs
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  gitignoreLint: {
    headers: false,
  },
})
```

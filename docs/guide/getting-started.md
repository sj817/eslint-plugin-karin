# 快速开始

`@qwqo/eslint-plugin-karin` 是一个单包开箱即用的扁平化 ESLint 配置与规则集，内部已直接打包 `neostandard`、`eslint-plugin-import-x`、`eslint-plugin-perfectionist`、`eslint-plugin-unicorn`、`eslint-plugin-vue`、`@eslint-react/eslint-plugin`、`eslint-plugin-react-hooks`、`eslint-config-prettier` 与 `eslint-plugin-prettier` 等全部依赖，无需手工拼装十余个插件

## 环境要求与安装

请确保开发环境满足以下版本约束：

| 依赖 | 最低版本 | 说明 |
| --- | --- | --- |
| Node.js | `>= 20.11.0` | 由 `package.json` 的 `engines.node` 声明 |
| ESLint | `>= 9.10.0` | 原生支持 Flat Config（兼容 v9 与 v10） |
| TypeScript | `>= 5.0.0` | 可选 `peerDependencies`，纯 JS 项目可不装 |

使用任意包管理器安装本预设包（若项目已安装 `eslint >= 9.10.0` 与 `typescript >= 5.0.0`，直接复用现有版本即可，无需重复安装）：

::: code-group

```bash [pnpm]
pnpm add -D @qwqo/eslint-plugin-karin
```

```bash [npm]
npm install -D @qwqo/eslint-plugin-karin
```

```bash [yarn]
yarn add -D @qwqo/eslint-plugin-karin
```

:::

::: tip 尚未安装 ESLint 的新项目
如果当前仓库还没有安装 `eslint`，顺手补装即可：`pnpm add -D eslint`
:::

## 创建配置文件

在项目根目录创建扁平化配置文件，推荐优先使用 `eslint.config.mjs`，也可以按团队习惯使用 `eslint.config.ts`

::: code-group

```js [eslint.config.mjs]
// @ts-check
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig()
```

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig()
```

:::

需要同时开启 Vue 3、React 或 Prettier 时，直接向 `defineConfig()` 传入选项即可：

::: code-group

```js [Vue 3 项目]
// @ts-check
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  browser: true,
  prettier: true,
  vue: true,
})
```

```js [React 项目]
// @ts-check
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  browser: true,
  prettier: true,
  react: true,
})
```

```js [Node.js / SDK 库]
// @ts-check
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  strictExports: true,
})
```

:::

## 为什么通常不需要安装 `jiti`

在 Flat Config 时代，使用 `eslint.config.mjs` 本身就是原生 ESM，Node.js 可直接加载，**完全不需要安装 `jiti`**；在文件顶部加上 `// @ts-check` 注释后，编辑器依然会依据本包导出的 `.d.mts` 类型声明提供完整的参数补全与类型检查

如果你更偏好使用 `eslint.config.ts`：

- **ESLint 10 + Node.js 22.18+ / 24**：可以通过原生 TS 配置加载 Flag（`unstable_native_nodejs_ts_config`）直接解析 `eslint.config.ts`，依然无需安装 `jiti`。详见[编辑器集成与 CI](./editor-and-ci)
- **ESLint 9 或旧版 Node.js**：只有在不开启原生 Flag 且使用 `.ts` 后缀配置文件时，才需要额外执行 `pnpm add -D jiti`

::: tip 选型建议
为了保持 `devDependencies` 最简且兼容所有 CI / 编辑器环境，最省心的默认方案是直接使用 `eslint.config.mjs` 并在首行加上 `// @ts-check`
:::

## 配置常用脚本

在项目 `package.json` 的 `scripts` 中添加检查与自动修复命令：

```json
{
  "scripts": {
    "lint": "eslint .",
    "lint:fix": "eslint . --fix"
  }
}
```

## 验证运行

安装并创建配置后，执行以下命令验证规则是否正常生效：

::: code-group

```bash [检查问题]
pnpm run lint
```

```bash [自动修复]
pnpm run lint:fix
```

```bash [检查单个文件]
npx eslint src/index.ts
```

:::

如果命令顺利执行并输出预期的规则提示（或无报错通过），说明配置已生效

接下来你可以：

- 前往[配置参数手册](./options)了解 `KarinEslintOptions` 的全部选项与导出的模块构建器
- 前往[双排版模式与 Prettier 协同](./prettier)在默认 `@stylistic` 极速模式与 `prettier: true` 之间做选择
- 前往[编辑器集成与 CI](./editor-and-ci)配置保存自动修复、可视化调试器与 GitHub Actions
- 如果你是老项目接入，直接阅读[迁移与故障排查](./migration)

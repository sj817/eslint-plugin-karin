# YAML 配置文件校验 `eslint-plugin-yml`

| 规则 ID | 来源插件 | 默认级别 | 自动修复 | 关联配置项 |
| --- | --- | --- | --- | --- |
| `yml/*` | `eslint-plugin-yml` | `error` | 是 | `yaml` |

## 规则说明

默认校验仓库内全部 `**/*.{yml,yaml}` 配置文件（自动忽略 `pnpm-lock.yaml`），守护 GitHub Actions、Docker Compose、`pnpm-workspace.yaml` 等核心工程配置：

- 解析层直接拦截重复键（`Map keys must be unique`）与非法缩进语法错误
- 原生模式下启用 `flat/standard` 规范 2 空格缩进、引号与空白风格
- 开启 `prettier: true` 时自动切换为 `flat/recommended` + `flat/prettier`，与 Prettier 零冲突协同

## 正反例对比

::: code-group

```yaml [❌ 违规：重复键与错误 4 空格缩进]
server:
    port: 3000
    port: 4000
```

```yaml [✅ 规范：唯一键名与标准 2 空格缩进]
server:
  port: 3000
  host: 127.0.0.1
```

:::

## 自定义与覆写

```js
// eslint.config.mjs
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  yaml: {
    overrides: {
      'yml/indent': ['error', 2],
      'yml/quotes': ['error', { prefer: 'single' }],
    },
  },
})
```

如需关闭 YAML 校验，传入 `yaml: false` 即可

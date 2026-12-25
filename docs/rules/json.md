# JSON / JSONC / JSON5 校验 `@eslint/json`

| 规则 ID | 来源插件 | 默认级别 | 自动修复 | 关联配置项 |
| --- | --- | --- | --- | --- |
| `json/*` | `@eslint/json`（ESLint 官方） | `error` | 否 | `json` |

## 规则说明

默认内置官方 `@eslint/json` 语言插件，按文件类型自动分流解析，彻底区分严格 JSON 与允许注释/尾逗号的配置文件：

| 配置块 | 匹配文件 | 解析方言 |
| --- | --- | --- |
| `karin/json` | `**/*.json`（自动排除 `jsoncFiles` 与 `json5Files`） | `json/json`（严格模式） |
| `karin/jsonc` | `**/*.jsonc`、`tsconfig*.json`、`jsconfig*.json`、`.vscode/*.json` | `json/jsonc`（允许注释与尾逗号） |
| `karin/json5` | `**/*.json5` | `json/json5` |

内置开启 4 条零误报推荐规则：`json/no-duplicate-keys`（禁止重复键）、`json/no-empty-keys`（禁止空键名）、`json/no-unnormalized-keys` 与 `json/no-unsafe-values`，并已在默认忽略列表中自动跳过 `package-lock.json` 等锁文件

## 正反例对比

::: code-group

```json [❌ 违规：标准 JSON 出现重复键或注释]
{
  "name": "demo",
  "name": "duplicate"
}
```

```jsonc [✅ 规范：tsconfig.json 自动走 JSONC 放行注释]
{
  // 允许注释与尾逗号
  "compilerOptions": {
    "strict": true,
  }
}
```

:::

## 自定义与覆写

```js
// eslint.config.mjs
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  json: {
    // 追加需要放行注释的配置文件
    jsoncFiles: ['**/*.jsonc', '**/tsconfig*.json', '**/.vscode/*.json', 'biome.json'],
    overrides: {
      'json/sort-keys': 'warn',
    },
  },
})
```

如需关闭 JSON 校验，传入 `json: false` 即可

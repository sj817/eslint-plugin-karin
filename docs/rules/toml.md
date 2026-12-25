# TOML 配置文件校验 `eslint-plugin-toml`

| 规则 ID | 来源插件 | 默认级别 | 自动修复 | 关联配置项 |
| --- | --- | --- | --- | --- |
| `toml/*` | `eslint-plugin-toml` | `error` | 是 | `toml` |

## 规则说明

默认校验仓库内全部 `**/*.toml` 配置文件（如 `Cargo.toml`、`pyproject.toml`、`wrangler.toml`），拦截重复键、非法语法与缩进不一致问题

## 正反例对比

::: code-group

```toml [❌ 违规：重复键定义]
[package]
name = "demo"
name = "duplicate"
```

```toml [✅ 规范：键名唯一且格式整洁]
[package]
name = "demo"
version = "1.0.0"
```

:::

## 自定义与覆写

```js
// eslint.config.mjs
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  toml: false,
})
```

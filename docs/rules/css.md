# CSS 样式校验 `@eslint/css`

| 规则 ID | 来源插件 | 默认级别 | 自动修复 | 关联配置项 |
| --- | --- | --- | --- | --- |
| `css/*` | `@eslint/css`（ESLint 官方） | 按需开启（`error`） | 否 | `css` |

## 规则说明

为避免与 Tailwind CSS v4 或 PostCSS 扩展语法冲突，CSS 校验默认关闭；传入 `css: true` 即可开启官方 `@eslint/css`（默认启用 `tolerant: true` 宽容解析模式），自动拦截空规则块、无效属性名、重复导入与 `!important` 滥用

## 正反例对比

::: code-group

```css [❌ 违规：空选择器块与拼写错误属性]
.empty {}

.card {
  colr: red;
}
```

```css [✅ 规范：有效属性声明]
.card {
  color: #182032;
}
```

:::

## 自定义与覆写

```js
// eslint.config.mjs
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  css: {
    tolerant: true,
    overrides: {
      'css/no-important': 'warn',
    },
  },
})
```

# 正则表达式安全检查 `eslint-plugin-regexp`

| 规则 ID | 来源插件 | 默认级别 | 自动修复 | 关联配置项 |
| --- | --- | --- | --- | --- |
| `regexp/*` | `eslint-plugin-regexp` | `error` | 部分 | `regexp` |

## 规则说明

默认全局开启 `eslint-plugin-regexp` 推荐规则集，静态识别灾难性回溯（ReDoS 风险）、多余字符转义、恒假/重复字符集与可读性极差的正则写法

## 正反例对比

::: code-group

```ts [❌ 违规：存在指数级回溯风险的嵌套量词]
export const unsafe = /^(?:a+)+$/
```

```ts [✅ 规范：线性时间匹配]
export const safe = /^a+$/
```

:::

## 自定义与覆写

```js
// eslint.config.mjs
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  regexp: {
    overrides: {
      'regexp/no-unused-capturing-group': 'off',
    },
  },
})
```

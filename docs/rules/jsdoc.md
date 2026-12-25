# JSDoc 注释契约 `eslint-plugin-jsdoc`

| 规则 ID | 来源插件 | 默认级别 | 自动修复 | 关联配置项 |
| --- | --- | --- | --- | --- |
| `jsdoc/*` | `eslint-plugin-jsdoc` | 按需开启 | 部分 | `jsdoc` |

## 规则说明

传入 `jsdoc: true` 开启实用、不啰嗦的 JSDoc 契约校验，重点防止文档与代码签名漂移：校验 `@param` 参数名是否与函数签名一致、标签拼写是否合法、注释星号对齐以及空标签检测

## 正反例对比

::: code-group

```ts [❌ 违规：@param 参数名与函数签名不一致]
/**
 * 格式化标题
 * @param oldName 标题文本
 */
export const formatTitle = (title: string): string => title.trim()
```

```ts [✅ 规范：参数名与签名严格对齐]
/**
 * 格式化标题
 * @param title 标题文本
 */
export const formatTitle = (title: string): string => title.trim()
```

:::

## 自定义与覆写

```js
// eslint.config.mjs
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  jsdoc: true,
})
```

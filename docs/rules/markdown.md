# Markdown 文档校验 `@eslint/markdown`

| 规则 ID | 来源插件 | 默认级别 | 自动修复 | 关联配置项 |
| --- | --- | --- | --- | --- |
| `markdown/*` | `@eslint/markdown`（ESLint 官方） | `error` | 部分 | `markdown` |

## 规则说明

默认以 GitHub Flavored Markdown（`markdown/gfm`）方言校验仓库内全部 `**/*.md` 文档，聚焦结构完整与链接防错：

- 拦截空链接（`markdown/no-empty-links`）与空图片（`markdown/no-empty-images`）
- 强制围栏代码块标明语言（`markdown/fenced-code-language`）
- 约束标题层级连续不跳级（`markdown/heading-increment`）与单文档单 H1（`markdown/no-multiple-h1`）
- 自动关闭容易在 VitePress / 警告块语法中误报的 `markdown/no-missing-label-refs`

如需进一步校验 `.md` 围栏代码块里的 JS/TS 片段，可开启 `markdown: { codeBlocks: true }`，配置工厂会自动关闭文档片段中易误报的 `no-unused-vars`、`no-undef` 与 `import-x/no-unresolved`

## 正反例对比

::: code-group

````markdown [❌ 违规：空链接、代码块缺语言标记]
# 使用指南

查看 [配置手册]()

```
const a = 1
```
````

````markdown [✅ 规范：有效链接与明确代码块语言]
# 使用指南

查看 [配置手册](/guide/options)

```ts
const a = 1
```
````

:::

## 自定义与覆写

```js
// eslint.config.mjs
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  markdown: {
    codeBlocks: true,
    language: 'gfm',
    overrides: {
      'markdown/no-multiple-h1': 'off',
    },
  },
})
```

如需关闭 Markdown 校验，传入 `markdown: false` 即可

# 禁止隐式 eval `@typescript-eslint/no-implied-eval`

| 项目 | 说明 |
| --- | --- |
| 规则 ID | `@typescript-eslint/no-implied-eval` |
| 是否需要类型感知 | 是（基于 `projectService`） |
| 默认级别 | `error` |
| 自动修复 | 否 |
| 关联配置项 | `typescript.typeAware`、`typescript.allowDefaultProject`、`typescript.tsconfigRootDir`、`typescript.overrides` |

## 规则说明

本规则在 `**/*.{ts,mts,cts,tsx}` 文件中替代原生 ESLint 规则 `no-implied-eval`（预设已将原生 `no-implied-eval` 设为 `'off'`），用于禁止向 `setTimeout`、`setInterval`、`setImmediate`、`execScript` 传入字符串以动态执行代码，并禁止通过 `new Function()` 构造函数生成代码

借助 TypeScript 的类型信息，该规则不仅能识别字面量字符串，还能准确识别类型推断为 `string` 或联合类型包含 `string` 的变量与函数返回值，从而在编译期拦截潜在的代码注入与 CSP（内容安全策略）违规风险

## 正反例对比

::: code-group

```ts [❌ 错误示例]
const code = 'console.log("hello")'

setTimeout('console.log("hi")', 100)
setInterval(code, 1000)

const fn = new Function('a', 'b', 'return a + b')
```

```ts [✅ 正确示例]
setTimeout(() => {
  console.log('hi')
}, 100)

setInterval(() => {
  console.log('hello')
}, 1000)

const fn = (a: number, b: number) => a + b
```

:::

## 自定义与覆写

通过 `typescript.overrides` 可覆写本规则的检查级别：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  typescript: {
    overrides: {
      '@typescript-eslint/no-implied-eval': 'warn',
    },
  },
})
```

当关闭类型感知检查（`typeAware: false`）时，本规则不会启用，如需对纯语法层进行限制，可手动恢复原生 `no-implied-eval`：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  typescript: {
    typeAware: false,
    overrides: {
      'no-implied-eval': 'error',
    },
  },
})
```

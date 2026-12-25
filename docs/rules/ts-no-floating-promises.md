# 禁止未处理的 Promise `@typescript-eslint/no-floating-promises`

| 项目 | 说明 |
| --- | --- |
| 规则 ID | `@typescript-eslint/no-floating-promises` |
| 是否需要类型感知 | 是（基于 `projectService`） |
| 默认级别 | `error`（`{ ignoreVoid: true }`） |
| 自动修复 | 否（提供建议操作） |
| 关联配置项 | `typescript.typeAware`、`typescript.allowDefaultProject`、`typescript.tsconfigRootDir`、`typescript.overrides` |

## 规则说明

本规则在 `**/*.{ts,mts,cts,tsx}` 文件中生效（配置块名称 `${prefix}/typed`），要求所有返回的 `Promise` 都必须被显式处理（如 `await`、`.then()` / `.catch()` 或 `return`），避免异步异常沦为未捕获的 `unhandledRejection`

预设默认启用了以下两项配套设计：

- `ignoreVoid: true`：当确实需要「触发后不等待」时，允许使用 `void promise` 显式声明忽略返回值，向审查者与工具表明这是有意为之的 fire-and-forget 调用
- `**/*.test-d.ts` 自动豁免：在 `${prefix}/type-tests` 配置块中，针对类型测试文件默认关闭本规则，避免 `expectTypeOf(asyncFn())` 等纯类型断言被误报

## 正反例对比

::: code-group

```ts [❌ 错误示例]
async function sendNotify() {
  await Promise.resolve('sent')
}

function handleRequest() {
  sendNotify()
}
```

```ts [✅ 正确示例]
async function sendNotify() {
  await Promise.resolve('sent')
}

async function handleRequest() {
  await sendNotify()
}

function fireAndForget() {
  void sendNotify()
}
```

:::

## 自定义与覆写

如需在 `typescript.overrides` 中禁止 `void` 忽略写法，或将该规则降级为警告：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  typescript: {
    overrides: {
      '@typescript-eslint/no-floating-promises': ['error', { ignoreVoid: false }],
    },
  },
})
```

如果项目不希望启用基于 `projectService` 的类型检查，可将 `typescript.typeAware` 设为 `false`，本规则会随类型感知规则块一并关闭：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  typescript: {
    typeAware: false,
  },
})
```

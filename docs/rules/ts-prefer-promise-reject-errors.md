# 强制使用 Error 对象拒绝 Promise `@typescript-eslint/prefer-promise-reject-errors`

| 项目 | 说明 |
| --- | --- |
| 规则 ID | `@typescript-eslint/prefer-promise-reject-errors` |
| 是否需要类型感知 | 是（基于 `projectService`） |
| 默认级别 | `error`（`{ allowThrowingAny: true, allowThrowingUnknown: true }`） |
| 自动修复 | 否 |
| 关联配置项 | `typescript.typeAware`、`typescript.allowDefaultProject`、`typescript.tsconfigRootDir`、`typescript.overrides` |

## 规则说明

本规则在 `**/*.{ts,mts,cts,tsx}` 文件中生效（配置块名称 `${prefix}/typed`），要求在调用 `Promise.reject()` 或 `reject()` 回调时传入 `Error` 实例（或其子类），以确保错误对象包含完整的调用栈（`stack`）与标准错误语义

预设默认配置了以下放宽项，避免在第三方库互操作或 `catch` 透传场景产生过度干扰：

- `allowThrowingAny: true`：允许传递类型为 `any` 的错误值
- `allowThrowingUnknown: true`：允许在 `catch (err)` 等场景直接透传类型为 `unknown` 的错误值

## 正反例对比

::: code-group

```ts [❌ 错误示例]
async function fetchData() {
  return Promise.reject('network error')
}

function loadConfig() {
  return new Promise((_resolve, reject) => {
    reject({ code: 500 })
  })
}
```

```ts [✅ 正确示例]
async function fetchData() {
  return Promise.reject(new Error('network error'))
}

function loadConfig() {
  return new Promise((_resolve, reject) => {
    reject(new Error('config load failed'))
  })
}

// 预设允许透传 unknown 类型的异常
function wrapTask(fn: () => Promise<void>) {
  return fn().catch((err: unknown) => Promise.reject(err))
}
```

:::

## 自定义与覆写

如需启用更严格的错误类型约束（禁止透传 `any` 与 `unknown`），可通过 `typescript.overrides` 覆盖默认选项：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  typescript: {
    overrides: {
      '@typescript-eslint/prefer-promise-reject-errors': [
        'error',
        {
          allowThrowingAny: false,
          allowThrowingUnknown: false,
        },
      ],
    },
  },
})
```

如果项目需要整体关闭类型感知规则，也可将 `typescript.typeAware` 设为 `false`：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  typescript: {
    typeAware: false,
  },
})
```

# 联合与交叉类型自然排序 perfectionist/sort-union-types

| 属性 | 说明 |
| :--- | :--- |
| 规则 ID | `perfectionist/sort-union-types`、`perfectionist/sort-intersection-types` |
| 来源插件 | `eslint-plugin-perfectionist`（`recommended-natural`） |
| 默认级别 | `error` |
| 自动修复 | 支持 |
| 关联配置项 | `vue` |

## 规则说明

这两条规则分别对 TypeScript 的联合类型（`A | B | C`）与交叉类型（`A & B & C`）成员执行自然字母序排列，消除无意义的人工排列差异，并在 Git Diff 中减少因成员顺序变动引发的无用冲突

两条规则均由 `src/configs/perfectionist.ts` 中的 `recommended-natural` 预设默认开启，覆盖 `JS_TS_FILES`（启用 `vue` 时同步覆盖 `.vue` 文件）

## 正反例对比

::: code-group

```ts [❌ 修复前]
export type Role = 'user' | 'admin' | 'guest'

export type NullableValue = undefined | string | null

export type FullProfile = Timestamps & UserInfo & Auditable
```

```ts [✅ eslint --fix 后]
export type Role = 'admin' | 'guest' | 'user'

export type NullableValue = null | string | undefined

export type FullProfile = Auditable & Timestamps & UserInfo
```

:::

## 自定义与覆写

如果希望将 `null` / `undefined` 固定放在联合类型末尾（常见于强调主类型的可读性偏好），可以通过 `groups` 配置项定制分组顺序：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig().concat({
  rules: {
    'perfectionist/sort-union-types': [
      'error',
      {
        groups: ['unknown', 'nullish'],
        type: 'natural',
      },
    ],
    'perfectionist/sort-intersection-types': ['error', { type: 'natural' }],
  },
})
```

# 接口成员自然排序 perfectionist/sort-interfaces

| 属性 | 说明 |
| :--- | :--- |
| 规则 ID | `perfectionist/sort-interfaces` |
| 来源插件 | `eslint-plugin-perfectionist`（`recommended-natural`） |
| 默认级别 | `error` |
| 自动修复 | 支持 |
| 关联配置项 | `vue` |

## 规则说明

`perfectionist/sort-interfaces` 强制 TypeScript `interface` 声明中的属性签名、方法签名等成员按自然字母序（Natural Sort）排列。自然排序能正确理解数字大小与忽略大小写，例如 `level2` 会排在 `level10` 之前

该规则由 `src/configs/perfectionist.ts` 中的 `recommended-natural` 预设默认开启，覆盖 `JS_TS_FILES`，启用 `vue: true` 时同步覆盖 `.vue` 单文件组件

## 正反例对比

::: code-group

```ts [❌ 修复前]
export interface UserProfile {
  role: 'admin' | 'guest' | 'user'
  level10: number
  id: string
  bio?: string
  level2: number
  email: string
}
```

```ts [✅ eslint --fix 后]
export interface UserProfile {
  bio?: string
  email: string
  id: string
  level2: number
  level10: number
  role: 'admin' | 'guest' | 'user'
}
```

:::

## 自定义与覆写

若团队希望按“必填成员在前、可选成员在后”或按属性/方法分组排序，可在 flat config 末尾覆写 `perfectionist/sort-interfaces`：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig().concat({
  rules: {
    'perfectionist/sort-interfaces': [
      'error',
      {
        groups: ['required-property', 'optional-property', 'method'],
        type: 'natural',
      },
    ],
  },
})
```

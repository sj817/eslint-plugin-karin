# 强制数组排序提供比较函数 `@typescript-eslint/require-array-sort-compare`

| 项目 | 说明 |
| --- | --- |
| 规则 ID | `@typescript-eslint/require-array-sort-compare` |
| 是否需要类型感知 | 是（基于 `projectService`） |
| 默认级别 | `error`（`{ ignoreStringArrays: true }`） |
| 自动修复 | 否 |
| 关联配置项 | `typescript.typeAware`、`typescript.allowDefaultProject`、`typescript.tsconfigRootDir`、`typescript.overrides` |

## 规则说明

本规则在 `**/*.{ts,mts,cts,tsx}` 文件中生效（配置块名称 `${prefix}/typed`），用于拦截未传入比较函数的 `Array.prototype.sort()` / `Array.prototype.toSorted()` 调用

JavaScript 的默认排序会将元素转换为 UTF-16 字符串后再按字典序比较，导致数字数组 `[10, 2, 1]` 被错误排成 `[1, 10, 2]`

预设默认开启了 `ignoreStringArrays: true`，允许纯字符串数组直接调用 `.sort()`，避免给直观的字母排序增加冗余样板代码；但数字数组、对象数组或联合类型数组必须显式传入比较函数

## 正反例对比

::: code-group

```ts [❌ 错误示例]
const scores = [10, 2, 1, 20]
scores.sort()

const sortedScores = scores.toSorted()
```

```ts [✅ 正确示例]
const scores = [10, 2, 1, 20]
scores.sort((a, b) => a - b)

const sortedScores = scores.toSorted((a, b) => a - b)

// 预设开启 ignoreStringArrays: true，纯字符串数组可省略比较函数
const names = ['Charlie', 'Alice', 'Bob']
names.sort()
```

:::

## 自定义与覆写

如需连字符串数组也强制显式传入比较函数（例如统一使用 `localeCompare`），可通过 `typescript.overrides` 关闭 `ignoreStringArrays`：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  typescript: {
    overrides: {
      '@typescript-eslint/require-array-sort-compare': [
        'error',
        { ignoreStringArrays: false },
      ],
    },
  },
})
```

如果项目不启用基于 `projectService` 的类型感知规则，可将 `typescript.typeAware` 设为 `false`：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  typescript: {
    typeAware: false,
  },
})
```

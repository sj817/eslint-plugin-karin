# 圈复杂度控制 `complexity`

| 规则 ID | 来源 | 默认级别 | 自动修复 | 关联配置项 |
| --- | --- | --- | --- | --- |
| `complexity` | ESLint 内置 | `warn`（上限 `12`） | 否 | `complexity` |

## 规则说明

圈复杂度衡量单个函数内部独立执行路径的数量（每个 `if`、`switch case`、`for`/`while`、`?:`、`&&`/`||`/`??` 都会使复杂度加 1）。默认以 `['warn', 12]` 全局开启：

- 阈值 `12` 允许普通业务函数包含合理的早退守卫与空值合并，不易产生噪音告警
- 一旦超过 `12`，在编辑器中给出温和黄线提醒，促使及时拆分子函数或用映射表替代深层分支
- 对核心底层库（如工具包或协议解析层）可通过对象形式收紧为 `error` 级别

## 正反例对比

::: code-group

```ts [❌ 违规：深层嵌套分支堆积在单一函数内]
export const resolveRate = (role: string, level: number, vip: boolean) => {
  if (role === 'admin') {
    if (level > 5) return vip ? 0.5 : 0.6
    if (level > 3) return vip ? 0.65 : 0.7
    return 0.8
  }
  if (role === 'editor') {
    if (level > 5) return vip ? 0.7 : 0.75
    if (level > 3) return vip ? 0.8 : 0.85
    return 0.9
  }
  return vip ? 0.92 : 1
}
```

```ts [✅ 规范：拆分表驱动与清爽早退函数降低分支深度]
const BASE_RATES: Record<string, number> = {
  admin: 0.8,
  editor: 0.9,
}

const getTierDiscount = (level: number): number => {
  if (level > 5) return 0.2
  if (level > 3) return 0.1

  return 0
}

export const resolveRate = (role: string, level: number, vip: boolean): number => {
  const base = BASE_RATES[role] ?? 1
  const discount = getTierDiscount(level) + (vip ? 0.05 : 0)

  return Math.max(0.5, base - discount)
}
```

:::

## 自定义与覆写

```js
// eslint.config.mjs
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  // 传数字按 warn 级别调整上限
  complexity: 10,
})
```

需要强拦截或彻底关闭时：

```js
// eslint.config.mjs
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  // 升级为 error 并收紧上限
  complexity: { level: 'error', max: 8 },
  // 或者传入 complexity: false 全局关闭
})
```

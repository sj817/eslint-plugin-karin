# 禁止错误的 for 循环方向 for-direction

| 项目 | 值 |
| --- | --- |
| 规则 ID | `for-direction` |
| 来源 | ESLint 核心规则 |
| 默认级别 | `error` |
| 自动修复 | 否 |
| 关联配置项 | 内置启用（无顶层开关） |

## 规则说明

`for-direction` 用于拦截 `for` 循环中更新表达式方向与终止条件相反的写法。此类错误通常源于复制粘贴循环模板时漏改 `++` / `--` 或比较符号，会导致循环条件永远成立并触发进程死循环、CPU 飙升或内存耗尽

该规则在 `src/configs/base.ts` 的 `${prefix}/retained-rules` 中以 `error` 级别强制启用，属于零误报的防御性检查

## 正反例对比

::: code-group

```ts [❌ 违规写法]
// i 从 0 开始却每次递减，条件 i < 10 永远为真，导致死循环
for (let i = 0; i < 10; i--) {
  processItem(i)
}

// i 从 10 开始却每次递增，条件 i >= 0 永远为真，导致死循环
for (let i = 10; i >= 0; i++) {
  processItem(i)
}
```

```ts [✅ 推荐写法]
for (let i = 0; i < 10; i++) {
  processItem(i)
}

for (let i = 10; i >= 0; i--) {
  processItem(i)
}
```

:::

## 自定义与覆写

`for-direction` 捕获的是确定的死循环缺陷，不建议在业务代码中关闭。如果存在极特殊的教学示例或测试用例需要展示错误循环，可通过追加配置块局部关闭：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig(
  {},
  {
    files: ['fixtures/bad-loops/**/*.ts'],
    rules: {
      'for-direction': 'off',
    },
  },
)
```

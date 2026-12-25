# 禁止重复或被覆盖的条件分支 no-dupe-else-if

| 项目 | 值 |
| --- | --- |
| 规则 ID | `no-dupe-else-if` |
| 来源 | ESLint 核心规则 |
| 默认级别 | `error` |
| 自动修复 | 否 |
| 关联配置项 | 内置启用（无顶层开关） |

## 规则说明

`no-dupe-else-if` 用于拦截 `if / else if` 条件链中完全重复，或已经被前面分支逻辑覆盖的子条件。后者在运行时永远不可达，通常说明开发者在复制条件分支时忘记修改变量名或运算符，或者错误地把更宽泛的条件放在了更具体的条件之前

该规则在 `src/configs/base.ts` 的 `${prefix}/retained-rules` 中以 `error` 级别强制启用

## 正反例对比

::: code-group

```ts [❌ 违规写法]
function describeState (a: boolean, b: boolean, c: boolean) {
  if (a) {
    return 'A'
  } else if (b) {
    return 'B'
  } else if (a) {
    // 重复分支，永远无法执行
    return 'A again'
  } else if (b && c) {
    // 已被前面的 else if (b) 完全覆盖，永远无法执行
    return 'B and C'
  }

  return 'none'
}
```

```ts [✅ 推荐写法]
function describeState (a: boolean, b: boolean, c: boolean) {
  if (a) return 'A'
  if (b && c) return 'B and C'
  if (b) return 'B'

  return 'none'
}
```

:::

## 自定义与覆写

重复或被覆盖的条件分支属于明确的逻辑缺陷，不建议在业务代码中关闭。如在极特殊的生成代码或测试夹具中需要豁免，可通过追加配置块局部关闭：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig(
  {},
  {
    files: ['fixtures/conditions/**/*.ts'],
    rules: {
      'no-dupe-else-if': 'off',
    },
  },
)
```

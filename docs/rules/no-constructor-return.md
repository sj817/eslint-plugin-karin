# 禁止在构造函数中返回值 no-constructor-return

| 项目 | 值 |
| --- | --- |
| 规则 ID | `no-constructor-return` |
| 来源 | ESLint 核心规则 |
| 默认级别 | `error` |
| 自动修复 | 否 |
| 关联配置项 | 内置启用（无顶层开关） |

## 规则说明

`no-constructor-return` 禁止在类的 `constructor` 中通过 `return <value>` 返回非空值。在 JavaScript 中，如果构造函数返回一个对象，会直接覆盖正在创建的新实例 `this`；如果返回原始值，又会被静默忽略，这两种行为都会破坏调用方对 `new ClassName()` 的直观预期

无值的裸 `return` 语句仅用于提前结束初始化流程，不会触发本规则报错。该规则在 `src/configs/base.ts` 的 `${prefix}/retained-rules` 中以 `error` 级别强制启用

## 正反例对比

::: code-group

```ts [❌ 违规写法]
class Session {
  private readonly id: string

  constructor (id: string) {
    this.id = id

    // 返回值会覆盖 this 实例或被静默忽略，导致调用行为不可预测
    return { id }
  }
}
```

```ts [✅ 推荐写法]
class Session {
  private readonly id: string

  constructor (id: string) {
    this.id = id
  }

  static create (id: string) {
    return new Session(id)
  }
}
```

:::

## 自定义与覆写

如需实现单例缓存或根据参数返回不同子类的实例，推荐使用静态工厂方法（如 `static create()`）。如果确有底层代理或兼容代码必须在 `constructor` 中返回值，可在对应文件范围内显式关闭：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig(
  {},
  {
    files: ['src/compat/singleton.ts'],
    rules: {
      'no-constructor-return': 'off',
    },
  },
)
```

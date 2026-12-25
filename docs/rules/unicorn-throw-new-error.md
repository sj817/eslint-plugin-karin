# `unicorn/throw-new-error`

强制在抛出内置 `Error` 及其子类时显式使用 `new` 关键字，保持异常构造风格一致并避免自定义错误类遗漏 `new` 导致运行时报错

| 属性 | 值 |
| :--- | :--- |
| 默认级别 | `error` |
| 自动修复 | 支持（`eslint --fix` 自动补齐 `new`） |
| 所属配置块 | `karin/unicorn` |
| 覆盖选项 | `unicorn.overrides` |

## 规则说明

虽然 JavaScript 允许直接调用 `Error('msg')`、`TypeError('msg')` 而不写 `new`，但这种写法与绝大多数类实例化风格相悖；更关键的是，ES6 `class` 定义的自定义错误子类必须通过 `new` 调用，否则会直接抛出 `TypeError: Class constructor ... cannot be invoked without 'new'`。统一使用 `new` 可以消除心智负担与潜在隐患

## 对比示例

::: code-group

```ts [❌ 违规写法]
throw Error('请求超时')
throw TypeError('参数必须为字符串')
throw RangeError('页码超出范围')
```

```ts [✅ 规范写法]
throw new Error('请求超时')
throw new TypeError('参数必须为字符串')
throw new RangeError('页码超出范围')
```

:::

## 搭配建议

本规则通常与 `unicorn/error-message` 协同工作：前者保证使用 `new` 实例化，后者保证传入有意义的错误消息

## 相关链接

- [unicorn/error-message](/rules/unicorn-error-message)
- [Unicorn 41 条全量索引](/rules/unicorn)
- [规则体系总览](/rules/overview)

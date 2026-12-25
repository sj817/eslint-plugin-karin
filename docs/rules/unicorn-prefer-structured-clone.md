# `unicorn/prefer-structured-clone`

优先使用原生 `structuredClone()` 替代 `JSON.parse(JSON.stringify(...))` 实现深拷贝，保留复杂内置类型并避免无声的数据丢失

| 属性 | 值 |
| :--- | :--- |
| 默认级别 | `error` |
| 自动修复 | 部分支持（复杂或带第二参数的场景需人工确认） |
| 所属配置块 | `karin/unicorn` |
| 覆盖选项 | `unicorn.overrides` |

## 规则说明

`JSON.parse(JSON.stringify(value))` 虽然常被当作深拷贝捷径，但存在多项隐蔽副作用：

- `Date` 会退化为 ISO 字符串，`RegExp`、`Map`、`Set` 会变成空对象 `{}`
- 对象中值为 `undefined`、函数或 `Symbol` 的属性会被静默丢弃
- `NaN`、`Infinity` 会被序列化为 `null`
- 存在循环引用时直接抛出 `TypeError`

原生 `structuredClone()` 已在 Node.js 17+ 与所有现代浏览器中内置，能够正确克隆 `Date`、`RegExp`、`Map`、`Set`、`ArrayBuffer`、类型化数组以及循环引用结构

## 对比示例

::: code-group

```ts [❌ 违规写法]
const snapshot = JSON.parse(JSON.stringify(state))
const copy = JSON.parse(JSON.stringify(payload))
```

```ts [✅ 规范写法]
const snapshot = structuredClone(state)
const copy = structuredClone(payload)
```

:::

## 使用注意

- `structuredClone()` 不能克隆函数、DOM 节点以及不可克隆的对象属性（会抛出 `DataCloneError`）
- 如果代码**有意**利用 JSON 序列化来剔除 `undefined` 字段或把对象规范化为纯 JSON 数据契约，请使用独立变量或辅助函数明确表达“序列化规范化”意图，或在对应行按需添加局部豁免注释

## 相关链接

- [Unicorn 41 条全量索引](/rules/unicorn)
- [规则体系总览](/rules/overview)

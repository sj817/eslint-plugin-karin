# `unicorn/no-array-fill-with-reference-type`

禁止向 `Array.prototype.fill()` 传入数组、对象等引用类型，防止多个数组元素共享同一个可变实例并互相污染

| 属性 | 值 |
| :--- | :--- |
| 默认级别 | `error` |
| 自动修复 | 不支持（需按业务意图改为工厂函数创建独立副本） |
| 所属配置块 | `karin/unicorn` |
| 覆盖选项 | `unicorn.overrides` |

## 规则说明

`Array.prototype.fill(value)` 不会克隆 `value`，而是把同一个引用写入目标范围的每一个槽位。对于原始值（如 `0`、`''`、`false`、`null`）这样做完全安全；但一旦传入 `{}`、`[]`、`new Map()` 或 `new Set()`，修改其中任意一项都会同步影响数组中的全部元素，且 TypeScript 类型检查不会对此发出任何警告

## 对比示例

::: code-group

```ts [❌ 违规写法]
const matrix = new Array(3).fill([])
matrix[0].push(1) // matrix 实际变成 [[1], [1], [1]]

const buckets = Array(4).fill({ count: 0 })
buckets[0].count = 1 // 全部 4 个对象的 count 都变成了 1
```

```ts [✅ 规范写法]
const matrix = Array.from({ length: 3 }, () => [])
matrix[0].push(1) // 仅第一项变成 [1]

const buckets = Array.from({ length: 4 }, () => ({ count: 0 }))
buckets[0].count = 1 // 仅第一项的 count 变成 1
```

:::

## 例外情况

使用原始类型或不可变常量填充数组时不受本规则限制，例如 `new Array(8).fill(0)` 或 `flags.fill(false)` 均为安全写法

## 相关链接

- [Unicorn 41 条全量索引](/rules/unicorn)
- [规则体系总览](/rules/overview)

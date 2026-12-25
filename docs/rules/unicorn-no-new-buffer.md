# `unicorn/no-new-buffer`

禁止使用已废弃且存在安全风险的 `new Buffer()` 构造函数，统一迁移至语义明确的 `Buffer.from()` 或 `Buffer.alloc()`

| 属性 | 值 |
| :--- | :--- |
| 默认级别 | `error` |
| 自动修复 | 支持（`eslint --fix` 根据参数形态自动迁移） |
| 所属配置块 | `karin/unicorn` |
| 覆盖选项 | `unicorn.overrides` |

## 规则说明

`new Buffer()` 自 Node.js 6 起即被标记为废弃，且在 Node.js 中会触发运行时弃用警告。它的核心问题是**重载语义危险**：传入字符串或数组时会按内容创建缓冲区，而传入数字时却会分配指定长度且可能包含旧进程敏感数据的未初始化内存。拆分到 `Buffer.from()` 与 `Buffer.alloc()` 后，分配零填充内存与拷贝现有数据的意图完全分离

## 对比示例

::: code-group

```ts [❌ 违规写法]
const fromText = new Buffer('hello world', 'utf8')
const fromBytes = new Buffer([1, 2, 3])
const empty = new Buffer(16)
```

```ts [✅ 规范写法]
const fromText = Buffer.from('hello world', 'utf8')
const fromBytes = Buffer.from([1, 2, 3])
const empty = Buffer.alloc(16)
```

:::

## 迁移对照

| 旧写法 | 推荐替代 | 说明 |
| :--- | :--- | :--- |
| `new Buffer(str, encoding)` | `Buffer.from(str, encoding)` | 从字符串按指定编码创建 |
| `new Buffer(array)` | `Buffer.from(array)` | 从字节数组或 `TypedArray` 创建 |
| `new Buffer(size)` | `Buffer.alloc(size)` | 分配指定字节数并自动清零 |

::: tip 性能敏感场景
若确定会立即覆写整段内存且需避免零填充开销，可显式使用 `Buffer.allocUnsafe(size)` 并在使用前完成写入
:::

## 相关链接

- [Unicorn 41 条全量索引](/rules/unicorn)
- [规则体系总览](/rules/overview)

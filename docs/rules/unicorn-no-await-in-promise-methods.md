# `unicorn/no-await-in-promise-methods`

禁止在 `Promise.all`、`Promise.allSettled`、`Promise.race`、`Promise.any` 的数组参数内部直接使用 `await`，防止本应并发执行的任务意外退化为串行等待

| 属性 | 值 |
| :--- | :--- |
| 默认级别 | `error` |
| 自动修复 | 不支持（涉及执行顺序与异常处理语义，需人工确认） |
| 所属配置块 | `karin/unicorn` |
| 覆盖选项 | `unicorn.overrides` |

## 规则说明

向 `Promise.all([await a(), await b()])` 传入 `await` 表达式时，JavaScript 会先按数组求值顺序等待 `a()` 完成，再发起 `b()`，最终只是把两个已经落定的值打包进 `Promise.all`。这不仅让并发调用白白损失吞吐量，还可能改变错误抛出时机，导致 `Promise.allSettled` 或 `Promise.race` 的语义完全失效

## 对比示例

::: code-group

```ts [❌ 违规写法]
const [profile, notices] = await Promise.all([
  await fetchProfile(userId),
  await fetchNotices(userId),
])

const results = await Promise.allSettled([
  await syncOrders(),
  await syncInventory(),
])
```

```ts [✅ 规范写法]
const [profile, notices] = await Promise.all([
  fetchProfile(userId),
  fetchNotices(userId),
])

const results = await Promise.allSettled([
  syncOrders(),
  syncInventory(),
])
```

:::

## 常见误区

若某个任务的**参数**本身依赖前一步的异步结果（例如 `fetchProfile(await getUserId())`），应把 `await` 提至 `Promise.all` 之外单独计算，再并发发起后续独立请求，以保持数据流清晰可读

```ts
const userId = await getUserId()
const [profile, notices] = await Promise.all([
  fetchProfile(userId),
  fetchNotices(userId),
])
```

## 相关链接

- [Unicorn 41 条全量索引](/rules/unicorn)
- [规则体系总览](/rules/overview)

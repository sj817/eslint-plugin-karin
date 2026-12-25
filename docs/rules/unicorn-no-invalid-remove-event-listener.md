# `unicorn/no-invalid-remove-event-listener`

禁止在 `removeEventListener` 中传入匿名函数、箭头函数或每次调用都会生成新引用的表达式（如 `.bind(this)`），防止事件监听无法解绑导致内存泄漏

| 属性 | 值 |
| :--- | :--- |
| 默认级别 | `error` |
| 自动修复 | 不支持（需在注册与移除两处复用同一函数引用） |
| 所属配置块 | `karin/unicorn` |
| 覆盖选项 | `unicorn.overrides` |

## 规则说明

DOM 与 Node.js `EventTarget` 的 `removeEventListener(type, listener)` 严格依据引用相等（`===`）匹配已注册的监听器。每次执行 `fn.bind(this)`、`() => handle()` 或 `function () {}` 都会创建全新的函数实例，传入 `removeEventListener` 时必然匹配失败，原有的监听器会一直留在目标对象上，造成重复回调或持续的内存泄漏

## 对比示例

::: code-group

```ts [❌ 违规写法]
window.removeEventListener('resize', handleResize.bind(this))
window.removeEventListener('scroll', () => onScroll())
button.removeEventListener('click', function () {
  submitForm()
})
```

```ts [✅ 规范写法]
const boundHandleResize = handleResize.bind(this)
window.addEventListener('resize', boundHandleResize)
window.removeEventListener('resize', boundHandleResize)

window.addEventListener('scroll', onScroll)
window.removeEventListener('scroll', onScroll)
```

:::

## 现代替代方案

在支持 `AbortController` 的运行环境中，也可以通过 `signal` 统一管理一组监听器的生命周期，无需逐一保存每个回调函数引用

```ts
const controller = new AbortController()
const { signal } = controller

window.addEventListener('resize', () => onResize(), { signal })
window.addEventListener('scroll', () => onScroll(), { signal })

// 组件卸载时一次性移除全部关联监听
controller.abort()
```

## 相关链接

- [Unicorn 41 条全量索引](/rules/unicorn)
- [规则体系总览](/rules/overview)

# React 19 & Hooks 深度实战

`@qwqo/eslint-plugin-karin` 基于现代 `@eslint-react/eslint-plugin` 与 `eslint-plugin-react-hooks` v7 构建 React 校验体系，按需启用 `react: true` 即可覆盖 Hooks 调用顺序、闭包依赖完整性、JSX 列表稳定 Key、渲染纯度与浏览器 DOM 安全防线

## 推荐配置

> [!IMPORTANT]
> `createReactConfig` 不会自动注入 `globals.browser`。在纯前端 React 应用或 Monorepo 前端子包中，请显式搭配 `browser: true` 或 `browser: string[]` 使用

::: code-group

```ts [单体前端 React 应用]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  browser: true,
  internalPattern: ['^@/'],
  react: true,
})
```

```ts [全栈 Monorepo（仅前端子应用注入浏览器与 React）]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  browser: ['apps/panel/**/*.{ts,tsx}', 'apps/admin/**/*.{ts,tsx}'],
  internalPattern: ['^@acme/'],
  react: {
    files: ['apps/{panel,admin}/**/*.{jsx,tsx}'],
    overrides: {
      '@eslint-react/dom-no-script-url': 'error',
    },
  },
})
```

:::

## 规则矩阵

在 `src/configs/react.ts` 中，`createReactConfig` 会生成 `${prefix}/react` 与 `${prefix}/react-hooks` 两个独立配置块，默认作用域均为 `**/*.{jsx,tsx}`（可通过 `react.files` 覆盖），并继承 `@eslint-react/eslint-plugin` 的 `configs.recommended` 插件注册与 `settings`

### React 与 DOM 安全规则（`${prefix}/react`）

| 规则名 | 默认级别 | 防护目标 |
| --- | --- | --- |
| `@eslint-react/dom-no-dangerously-set-innerhtml-with-children` | `error` | 禁止同时使用 `dangerouslySetInnerHTML` 与子元素，防止运行时直接抛错 |
| `@eslint-react/dom-no-render-return-value` | `error` | 禁止依赖旧版 `ReactDOM.render` 返回值 |
| `@eslint-react/dom-no-script-url` | `warn` | 拦截 `javascript:` 伪协议链接，降低 XSS 风险 |
| `@eslint-react/dom-no-unsafe-iframe-sandbox` | `warn` | 拦截同时开启 `allow-scripts` 与 `allow-same-origin` 的不安全沙箱 |
| `@eslint-react/dom-no-void-elements-with-children` | `error` | 禁止给 `<input>`、`<img>` 等空元素传递子节点或 `children` 属性 |
| `@eslint-react/jsx-no-children-prop-with-children` | `error` | 禁止同时传入 `children` 属性与 JSX 子节点 |
| `@eslint-react/jsx-no-key-after-spread` | `error` | 禁止将 `key` 放在 `{...props}` 展开之后，防止 React 19 Key 行为异常 |
| `@eslint-react/jsx-no-namespace` | `error` | 禁止使用 XML 命名空间形式的 JSX 标签或属性 |
| `@eslint-react/no-direct-mutation-state` | `error` | 禁止直接修改组件 `state`（类组件兼容防线） |
| `@eslint-react/no-missing-key` | `error` | 要求数组 `.map()` 等动态列表返回的 JSX 元素携带稳定 `key` |

如需追加或覆写上述规则，可通过 `react.overrides` 传入（该对象会展开到 `${prefix}/react` 块的 `rules` 中）

### React Hooks 规则（`${prefix}/react-hooks`）

| 规则名 | 默认级别 | 防护目标 |
| --- | --- | --- |
| `react-hooks/rules-of-hooks` | `error` | 强制所有 Hooks 在组件顶层或自定义 Hook 中以固定顺序调用 |
| `react-hooks/exhaustive-deps` | `warn` | 校验 `useEffect`、`useMemo`、`useCallback` 依赖数组，防止闭包陈旧值 |

## 高频反模式与正反例图鉴

### 早退守卫之后的条件 Hook 调用

所有 Hooks 必须在组件顶层以固定顺序执行。搭配 `@qwqo/karin/concise-guard` 编写早退守卫（如 `if (!visible) return null`）时，必须把所有 Hooks 声明放在早退守卫之前：

::: code-group

```tsx [❌ 严重 Bug：早退之后调用 useState，切换 visible 导致崩溃]
import { useState } from 'react'

export const DrawerModal = ({ visible }: { visible: boolean }) => {
  if (!visible) return null

  // ❌ react-hooks/rules-of-hooks
  const [tab, setTab] = useState<'basic' | 'advanced'>('basic')

  return <div onClick={() => setTab('advanced')}>{tab}</div>
}
```

```tsx [✅ 规范：顶层先声明全部 Hooks，再使用单行守卫早退]
import { useState } from 'react'

export const DrawerModal = ({ visible }: { visible: boolean }) => {
  const [tab, setTab] = useState<'basic' | 'advanced'>('basic')

  if (!visible) return null

  return (
    <button onClick={() => setTab('advanced')} type='button'>
      {tab}
    </button>
  )
}
```

:::

### `useEffect` 异步拉取、竞态取消与 `void` 悬空 Promise

`useEffect` 回调本身不能直接声明为 `async`（否则返回值是 `Promise` 而非清理函数），而在内部调用异步函数时若丢弃返回值又会触发 `@typescript-eslint/no-floating-promises`。推荐工程范式是 **`AbortController` + 内部 `try/catch/finally` + `void load()`**：

::: code-group

```tsx [❌ 违规：悬空 Promise 且缺少竞态取消]
useEffect(() => {
  // ❌ @typescript-eslint/no-floating-promises
  fetch(`/api/users/${userId}`)
    .then(res => res.json())
    .then(data => setUser(data))
}, [userId])
```

```tsx [✅ 规范：AbortController 取消旧请求并显式 void 调用]
useEffect(() => {
  if (!userId) return

  const controller = new AbortController()

  const loadUser = async (): Promise<void> => {
    try {
      const res = await fetch(`/api/users/${userId}`, { signal: controller.signal })

      if (!res.ok) return

      const payload = (await res.json()) as UserProfile

      setUser(payload)
    } catch {
      if (controller.signal.aborted) return

      setUser(null)
    }
  }

  void loadUser()

  return () => {
    controller.abort()
  }
}, [userId])
```

:::

### Hooks 闭包陈旧依赖陷阱

在定时器或事件订阅回调中直接读取状态变量而不列入依赖数组，会触发 `react-hooks/exhaustive-deps` 并导致陈旧闭包（Stale Closure）。优先使用函数式状态更新，避免无谓的副作用重建：

::: code-group

```tsx [❌ 陷阱：漏写 count 依赖，每秒永远设置成 0 + 1]
useEffect(() => {
  const id = window.setInterval(() => {
    // ⚠️ react-hooks/exhaustive-deps
    setCount(count + 1)
  }, 1000)

  return () => window.clearInterval(id)
}, [])
```

```tsx [✅ 规范：函数式状态更新，零外部状态依赖]
useEffect(() => {
  const id = window.setInterval(() => {
    setCount(prev => prev + 1)
  }, 1000)

  return () => {
    window.clearInterval(id)
  }
}, [])
```

:::

### 列表 `key` 缺失与 `{...props}` 展开覆盖

`@eslint-react/no-missing-key` 拦截缺失 `key` 的列表项；`@eslint-react/jsx-no-key-after-spread` 拦截把 `key` 写在展开属性之后的情况，避免 React 19 运行时警告与 Diff 退化：

::: code-group

```tsx [❌ 违规：缺失 key 或 key 位于展开属性之后]
<ul>
  {rows.map(row => (
    <li>{row.label}</li>
  ))}
</ul>

<div>
  {cards.map(card => (
    <CardItem {...card.props} key={card.id} />
  ))}
</div>
```

```tsx [✅ 规范：key 置于最前且绑定业务稳定主键]
<ul>
  {rows.map(row => (
    <li key={row.id}>{row.label}</li>
  ))}
</ul>

<div>
  {cards.map(card => (
    <CardItem key={card.id} {...card.props} />
  ))}
</div>
```

:::

### DOM 安全与 JSX 空元素约束

`@eslint-react` 的 DOM 系列规则在静态检查阶段即可拦截常见安全漏洞与运行时崩溃写法：

::: code-group

```tsx [❌ 违规：多种 DOM 安全与运行时隐患]
export const UnsafeWidgets = ({ html, url }: { html: string, url: string }) => (
  <div>
    {/* ❌ dom-no-dangerously-set-innerhtml-with-children */}
    <div dangerouslySetInnerHTML={{ __html: html }}>默认占位文字</div>

    {/* ⚠️ dom-no-script-url */}
    <a href='javascript:void(0)' onClick={() => {}}>点击操作</a>

    {/* ⚠️ dom-no-unsafe-iframe-sandbox */}
    <iframe sandbox='allow-scripts allow-same-origin' src={url} title='preview' />

    {/* ❌ dom-no-void-elements-with-children */}
    <input type='text'>禁止子节点</input>
  </div>
)
```

```tsx [✅ 规范：安全的 DOM 与语义化标签]
export const SafeWidgets = ({ html, url }: { html: string, url: string }) => (
  <div>
    <div dangerouslySetInnerHTML={{ __html: html }} />

    <button onClick={() => {}} type='button'>
      点击操作
    </button>

    <iframe sandbox='allow-scripts' src={url} title='preview' />

    <input type='text' />
  </div>
)
```

:::

### 派生过滤与回调引用稳定性

在大型列表看板中，将过滤计算放入 `useMemo`、将传递给子组件或原生表单的事件处理器放入 `useCallback`，可以保证渲染纯度与引用稳定性。同时注意将 `useMemo` / `useCallback` 的依赖数组严格补全，避免产生过期的过滤结果

## 真实过检工程样板

仓库 `examples/react-ts/` 提供了一套完整通过校验的 React 19 + TypeScript 成员名录看板，涵盖防抖 Hook、竞态取消拉取 Hook、纯展示状态胶囊组件与业务面板组件。请前往 [React 19 应用样板拆解](/showcase/react-ts) 查看逐文件源码分析

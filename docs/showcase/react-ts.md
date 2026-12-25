# React 19 应用样板拆解

`examples/react-ts/` 演示了一个完整的团队成员名录看板模块，包含 1 份配置、1 份领域类型、2 个自定义 Hooks 以及 2 个 React 组件，全部通过 `tests/examples.test.ts` 的零错误零警告校验

## 配置文件要点

<<< @/../examples/react-ts/eslint.config.ts

- `browser: true`：由于 `createReactConfig` 不会自动注入浏览器全局变量，这里显式为全部源码文件注入 `globals.browser`（使 `window.setTimeout`、`AbortController`、`fetch` 等均合法）
- `internalPattern: ['^@/']`：把 `@/*` 别名导入归入项目内部代码分组
- `react: true`：启用 `@eslint-react` DOM 安全规则集与 `react-hooks` 的 `rules-of-hooks` / `exhaustive-deps`

## 领域类型定义（`src/types/member.ts`）

<<< @/../examples/react-ts/src/types/member.ts

- **只读数据模型**：`MemberFilterState` 与 `TeamMember` 所有属性均标记 `readonly`，防止状态对象在组件渲染过程中被直接修改
- **自然字母序**：`MemberFilterState`（`keyword`、`onlyActive`、`role`）与 `TeamMember`（`avatarUrl` → `status`）以及联合类型 `MemberRole` 均按字母序排列

## 防抖自定义 Hook（`src/hooks/useDebouncedQuery.ts`）

<<< @/../examples/react-ts/src/hooks/useDebouncedQuery.ts

- **逻辑分段与早退**：`useEffect` 内部先检查 `if (delayMs <= 0)` 并立即更新状态、空行后 `return`，主逻辑无多余 `else` 嵌套
- **定时器副作用清理**：通过 `window.setTimeout` 与 `window.clearTimeout` 显式引用浏览器全局 API，并在 cleanup 函数中清理未触发的定时器
- **依赖数组完整**：`[delayMs, rawValue]` 满足 `react-hooks/exhaustive-deps`，避免陈旧闭包

## 异步拉取与派生过滤 Hook（`src/hooks/useMemberDirectory.ts`）

<<< @/../examples/react-ts/src/hooks/useMemberDirectory.ts

- **模块导入分层**：先导入 React 外部依赖，再导入相对路径 `./useDebouncedQuery`，最后集中 `import type`
- **纯过滤函数与连续单行守卫**：`matchesMember` 顶部的三个 `if (...) return ...` 紧邻排列，简洁易读且不增加嵌套层级
- **竞态取消与 `void` 触发**：在 `useEffect` 内部创建 `AbortController`，定义 `async fetchDirectory()` 并用 `try / catch / finally` 完整处理错误与 `loading` 状态；外层通过 `void fetchDirectory()` 启动，并在 cleanup 中调用 `controller.abort()`
- **引用稳定性**：派生列表使用 `useMemo`，事件更新器 `setKeyword`、`setRole`、`toggleOnlyActive`、`reload` 均使用 `useCallback` 并严格补全依赖数组

## 纯展示状态胶囊组件（`src/components/MemberStatusPill.tsx`）

<<< @/../examples/react-ts/src/components/MemberStatusPill.tsx

- **无副作用纯组件**：接收 `readonly status` 属性，通过 `STATUS_LABELS` 字典映射显示文本，无额外状态与副作用
- **精简导入**：仅包含 `import type { ReactElement }` 与 `import type { TeamMember }` 两行纯类型导入
- **显式返回类型**：标注 `: ReactElement`，让组件契约清晰可读

## 业务面板组件（`src/components/MemberDirectoryPanel.tsx`）

<<< @/../examples/react-ts/src/components/MemberDirectoryPanel.tsx

- **Hooks 顶层调用与早退守卫**：先在函数顶层调用 `useMemberDirectory(apiEndpoint)`，再通过 `if (errorMessage)` 返回错误提示视图，严格符合 `react-hooks/rules-of-hooks`
- **列表稳定 `key`**：角色下拉选项 `<option key={option.value}>` 与成员列表 `<li key={member.id}>` 均绑定稳定业务主键，满足 `@eslint-react/no-missing-key`
- **安全外链与协议校验**：渲染成员主页链接前先校验 `member.profileUrl.startsWith('https://')`（同时符合 `unicorn/prefer-string-starts-ends-with`），并为 `target='_blank'` 添加 `rel='noreferrer'`
- **语义化表单与按钮**：重试按钮显式指定 `type='button'`，输入框与下拉框均配备 `aria-label` 无障碍属性

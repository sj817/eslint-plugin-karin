# Vue 3.5 + Prettier 样板拆解

`examples/vue3-prettier/` 演示了一套零冲突集成 Prettier 的 Vue 3 + TypeScript 任务看板工程，包含 ESLint 与 Prettier 配置文件、领域类型、Composable、两个子组件和一个完整视图页

## ESLint 与 Prettier 协同配置

::: code-group

<<< @/../examples/vue3-prettier/eslint.config.ts [eslint.config.ts]

<<< @/../examples/vue3-prettier/prettier.config.mjs{js} [prettier.config.mjs]

:::

- `vue: true`：启用 `vue-eslint-parser`、`pluginVue.configs['flat/recommended']` 以及 `src/configs/vue.ts` 的全部调优规则，并自动为 `.vue` 注入 `globals.browser`
- `prettier: true`：在 `src/configs/prettier.ts` 中自动加载 `eslint-config-prettier` 关闭冲突的 `@stylistic` 与 `vue` 排版规则（包括 `vue/html-indent`、`vue/max-attributes-per-line`），并由 `eslint-plugin-prettier` 统一接管格式化
- `prettier.config.mjs`：直接 `export { default } from '@qwqo/eslint-plugin-karin/prettier'`，保证编辑器保存格式化与 ESLint CLI 使用同一套默认选项

## 领域类型定义（`src/types/task.ts`）

<<< @/../examples/vue3-prettier/src/types/task.ts

- 接口属性与字符串字面量联合类型（`TaskPriority`、`TaskStage`）均保持字母自然顺序
- 所有字段标记 `readonly`，避免在组件或 Composable 中误改源任务对象

## 筛选与统计 Composable（`src/composables/useTaskFilter.ts`）

<<< @/../examples/vue3-prettier/src/composables/useTaskFilter.ts

- **三段式导入**：先导入 `vue` 外部依赖，再分两行集中导入 `import type`（外部类型在前，本地类型在后）
- **纯派生 `computed`**：`filteredTasks` 与 `activeCount` 均无任何副作用，不会修改源 `tasks` 数组或改写其他 `ref`
- **连续单行守卫**：`isTaskMatched` 顶部使用四条紧邻的早退守卫，无嵌套 `if/else`
- **现代字符串与数组 API**：使用 `task.tags.some(...)` 与 `.toLowerCase().includes(...)`，代码简洁直观

## 优先级标签子组件（`src/components/TaskPriorityTag.vue`）

<<< @/../examples/vue3-prettier/src/components/TaskPriorityTag.vue

- **SFC 顶层块顺序**：严格按 `<script setup lang="ts">` → `<template>` → `<style scoped>` 排列，相邻块间保留空行
- **宏顺序与单向数据流**：先 `defineOptions`，再 `defineProps`，不直接改写 props，通过 `computed` 计算显示文本
- **标签自闭合规范**：内部 `<svg>` 的 `<circle ... />` 按 `vue/html-self-closing` 要求自闭合，而普通 HTML 标签 `<span>...</span>` 保持成对闭合

## 筛选栏受控子组件（`src/components/TaskFilterBar.vue`）

<<< @/../examples/vue3-prettier/src/components/TaskFilterBar.vue

- **完整宏顺序**：依次声明 `defineOptions` → `defineProps` → `defineEmits`
- **受控更新而非改写 `props`**：通过 `emit('update:keyword', target.value)`、`emit('update:priority', ...)`、`emit('update:stage', ...)` 与 `emit('update:onlyMine', ...)` 将变更回传父组件，避免触发 `vue/no-mutating-props`
- **事件处理器早退守卫**：每个处理函数均先判断 `if (!target) return`，保证空值安全且代码清爽
- **HTML 空元素自闭合**：所有 `<input ... />` 均按规范自闭合

## 看板视图页组件（`src/views/TaskBoardView.vue`）

<<< @/../examples/vue3-prettier/src/views/TaskBoardView.vue

- **四大编译宏齐备**：严格按照 `defineOptions` → `defineProps` → `defineEmits` → `defineSlots` 顺序声明完整对外契约
- **列表渲染规范**：使用 `v-if="filteredTasks.length > 0"` 放在外层 `<ul>`，`v-for="task in filteredTasks"` 放在内层 `<li>` 并绑定唯一 `:key="task.id"`，完全规避 `vue/no-use-v-if-with-v-for`
- **组件与插槽自闭合**：`<TaskFilterBar ... />`、`<TaskPriorityTag ... />` 与 `<slot name="headerExtra" />` 均按规范自闭合
- **组合式逻辑复用**：通过 `toRef(props, 'tasks')` 将 prop 转换为响应式引用传入 `useTaskFilter`，保持视图层简洁聚焦于布局与事件编排

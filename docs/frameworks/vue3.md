# Vue 3.5 & SFC 深度实战

开启 `vue: true` 后，`@qwqo/eslint-plugin-karin` 会自动加载 `eslint-plugin-vue` 的 `flat/recommended` 预设，并叠加 `vue-eslint-parser` 内嵌解析、`<script setup lang="ts">` 编译宏顺序、模板格式规范与浏览器全局变量注入，同时与智能导入排序、单行守卫、Unicorn 白名单及 Prettier 无缝协同

## 推荐配置

根据团队是否使用 Prettier 以及是否需要 `.vue` 类型感知，可以选择以下任一配方：

::: code-group

```ts [Vue 3 + 内置 Prettier（推荐前端团队）]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  internalPattern: ['^@/'],
  prettier: true,
  vue: true,
})
```

```ts [Vue 3 + 原生 @stylistic（零 Prettier 极速模式）]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  internalPattern: ['^@/'],
  vue: true,
})
```

```ts [开启 .vue 内部 TS 类型感知]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  typescript: {
    allowDefaultProject: ['scripts/*.ts'],
    tsconfigRootDir: import.meta.dirname,
  },
  vue: {
    // 需确保项目 tsconfig.json 的 include 已包含 src/**/*.vue
    typeAware: true,
  },
})
```

```ts [服务端渲染或纯逻辑隔离场景]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  vue: {
    // 覆盖默认的顶层标签顺序
    blockOrder: ['template', 'script', 'style'],
    // 关闭为 .vue 自动注入的 globals.browser
    browser: false,
    // 限制仅对指定目录生效
    files: ['apps/web/**/*.vue'],
    // 强制组件名为多单词（默认 false 以兼容 App.vue 与路由页 index.vue）
    multiWordComponentNames: true,
    // 按需覆写 Vue 规则
    overrides: {
      'vue/no-v-html': 'error',
    },
  },
})
```

:::

## SFC 解析器与配置块结构

在 `src/configs/vue.ts` 中，`createVueConfig` 会生成以下两类扁平配置块：

1. **官方推荐集归一化（`${prefix}/vue-preset-*`）**：基于 `pluginVue.configs['flat/recommended']`，为包含 `rules` 或 `languageOptions` 的配置块绑定目标文件范围（默认 `**/*.vue`），避免误伤非 Vue 文件
2. **业务调优主块（`${prefix}/vue`）**：挂载 `vue-eslint-parser` 作为主解析器，并按需注入 `globals.browser`（除非显式设置 `vue: { browser: false }`）

当 `typescript !== false`（默认开启）时，解析器选项会自动配置为：

- `extraFileExtensions: ['.vue']`、`ecmaVersion: 'latest'`、`sourceType: 'module'`
- `parser`: 复用 `neostandard` 提供的 `typescript-eslint` 解析器，解析 `<script lang="ts">` 与 `<script setup lang="ts">`
- `projectService`: 当 `vue.typeAware` 未开启（默认 `false`）时强制设为 `false`，实现零配置开箱即用；开启 `vue.typeAware: true` 后，会自动复用 `typescript.allowDefaultProject` 与 `typescript.tsconfigRootDir`（默认 `process.cwd()`）
- 关闭与 TypeScript 类型检查冲突的 `no-undef`（仅在开启 TS 时）和 `no-unused-vars`

> [!TIP]
> 在 `createBaseConfig` 与 `createUnicornConfig` 中，开启 `vue: true` 会自动把 `**/*.vue` 加入基础规则、排版规则与 Unicorn 规则的匹配范围，因此 `.vue` 文件的 `<script>` 同样享有清爽单行守卫、逻辑分段空行和现代 API 校验

## 内置调优规则矩阵

除 `eslint-plugin-vue` 的 `flat/recommended` 规则外，`src/configs/vue.ts` 显式定制了以下核心规则：

| 规则名 | 默认级别与参数 | 说明与配置开关 |
| --- | --- | --- |
| `vue/block-order` | `error`，`[['script', 'template'], 'style']` | 允许 `<script>` 或 `<template>` 居前，`<style>` 居末；可通过 `vue.blockOrder` 定制 |
| `vue/component-api-style` | `error`，`['script-setup', 'composition']` | 统一使用 `<script setup>` 或组合式 API，禁用选项式 API |
| `vue/define-macros-order` | `error`，`['defineOptions', 'defineProps', 'defineEmits', 'defineSlots']` | 统一四大编译宏的声明顺序 |
| `vue/html-indent` | `error`，`2` | 模板 HTML 统一 2 空格缩进（开启 `prettier: true` 后交由 Prettier 接管） |
| `vue/html-self-closing` | `error` | 组件、`svg`、`math` 与 HTML 空元素强制自闭合；普通 HTML 标签不自闭合 |
| `vue/max-attributes-per-line` | `error`，`{ multiline: { max: 1 }, singleline: { max: 3 } }` | 单行最多 3 个属性，多行每行 1 个（开启 `prettier: true` 后交由 Prettier 接管） |
| `vue/multi-word-component-names` | `off` | 默认关闭以兼容 `App.vue`、`index.vue`；传 `vue.multiWordComponentNames: true` 开启为 `error` |
| `vue/no-v-html` | `warn` | 提示 `v-html` 潜在 XSS 风险 |
| `vue/padding-line-between-blocks` | `error`，`'always'` | 相邻顶层块之间强制保留空行 |
| `vue/prefer-true-attribute-shorthand` | `off` | 默认关闭以避免 Element Plus / Naive UI 等 `[String, Number, Boolean]` 联合类型 `value` prop 简写后被解析为空字符串 `""`，按需可在 `vue.overrides` 开启 |

## 高频场景正反例图鉴

### SFC 顶层块顺序与编译宏声明顺序

顶层标签由 `vue/block-order` 与 `vue/padding-line-between-blocks` 约束，`<script setup>` 内四大宏由 `vue/define-macros-order` 约束

::: code-group

```vue [❌ 违规：style 置顶、块间无空行、宏顺序颠倒]
<style scoped>
.card { padding: 12px; }
</style>
<script setup lang="ts">
const emit = defineEmits<{ close: [] }>()
const props = defineProps<{ title: string }>()
defineOptions({ name: 'DialogCard' })
</script>
<template>
  <div class="card" @click="emit('close')">{{ props.title }}</div>
</template>
```

```vue [✅ 规范：结构清晰、宏顺序统一、块间留白]
<script setup lang="ts">
defineOptions({
  name: 'DialogCard',
})

const props = defineProps<{
  title: string
}>()

const emit = defineEmits<{
  close: []
}>()

defineSlots<{
  default?: () => unknown
}>()
</script>

<template>
  <div class="card" @click="emit('close')">
    <h4>{{ props.title }}</h4>
    <slot />
  </div>
</template>

<style scoped>
.card {
  padding: 12px;
}
</style>
```

:::

### 禁止 `v-if` 与 `v-for` 同节点混用

来自 `flat/recommended` 的 `vue/no-use-v-if-with-v-for` 阻止在同一元素上同时写 `v-for` 和 `v-if`。在 Vue 3 中 `v-if` 优先级高于 `v-for`，同节点混用不仅无法访问循环变量，也会带来语义混淆。应当通过 `computed` 先过滤，再渲染列表：

::: code-group

```vue [❌ 违规：同一节点混用 v-for 与 v-if]
<template>
  <ul>
    <li v-for="user in users" v-if="user.active" :key="user.id">
      {{ user.name }}
    </li>
  </ul>
</template>
```

```vue [✅ 规范：通过 computed 纯派生过滤后再渲染]
<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  users: Array<{ active: boolean, id: string, name: string }>
}>()

const activeUsers = computed(() => props.users.filter(user => user.active))
</script>

<template>
  <ul v-if="activeUsers.length > 0">
    <li v-for="user in activeUsers" :key="user.id">
      {{ user.name }}
    </li>
  </ul>
</template>
```

:::

### 禁止直接修改 `props`

来自 `flat/recommended` 的 `vue/no-mutating-props` 保护单向数据流。子组件应通过 `emit('update:xxx', value)` 通知父组件更新：

::: code-group

```vue [❌ 违规：在子组件内部直接改写 props]
<script setup lang="ts">
const props = defineProps<{
  filter: { keyword: string }
}>()
</script>

<template>
  <input v-model="props.filter.keyword" type="text" />
</template>
```

```vue [✅ 规范：通过 emit 事件通知父组件更新]
<script setup lang="ts">
const props = defineProps<{
  keyword: string
}>()

const emit = defineEmits<{
  'update:keyword': [value: string]
}>()

const onInput = (event: Event): void => {
  const target = event.target as HTMLInputElement | null

  if (!target) return

  emit('update:keyword', target.value)
}
</script>

<template>
  <input :value="props.keyword" type="text" @input="onInput" />
</template>
```

:::

### 禁止在 `computed` 中产生副作用

来自 `flat/recommended` 的 `vue/no-side-effects-in-computed-properties` 要求计算属性保持纯净。在 `computed` 内改写其他 `ref` 或调用原地排序 `.sort()` 都会引发难以排查的重算问题：

::: code-group

```ts [❌ 违规：computed 内原地 sort 污染源数组并改写外部 ref]
const totalMatched = ref(0)

const sortedItems = computed(() => {
  totalMatched.value = items.value.length

  return items.value.sort((a, b) => a.order - b.order)
})
```

```ts [✅ 规范：先浅拷贝再排序，计数独立派生]
const sortedItems = computed(() =>
  [...items.value].sort((a, b) => a.order - b.order),
)

const totalMatched = computed(() => sortedItems.value.length)
```

:::

### 布尔属性简写与标签自闭合规范

`vue/prefer-true-attribute-shorthand` 自动把 `:prop="true"` 简化为 `prop`；`vue/html-self-closing` 要求 Vue 组件、`svg`、`math` 与 HTML 空元素（如 `<input />`）自闭合，同时保留普通 HTML 容器标签（如 `<div></div>`、`<span></span>`）成对闭合：

::: code-group

```vue [❌ 修复前]
<template>
  <UserAvatar :rounded="true"></UserAvatar>
  <div class="divider" />
</template>
```

```vue [✅ eslint --fix 后]
<template>
  <UserAvatar rounded />
  <div class="divider"></div>
</template>
```

:::

### `<template v-for>` 的 `:key` 归属与 `v-html` 提示

`vue/no-v-for-template-key-on-child` 要求多根节点片段循环时将 `:key` 写在 `<template>` 上，而不是分散在内部子节点上；`vue/no-v-html` 默认以 `warn` 级别提醒谨慎渲染不可信 HTML：

::: code-group

```vue [❌ 违规：key 写在了 template 子节点上]
<template>
  <dl>
    <template v-for="field in fields">
      <dt :key="`${field.id}-label`">{{ field.label }}</dt>
      <dd :key="`${field.id}-value`">{{ field.value }}</dd>
    </template>
  </dl>
</template>
```

```vue [✅ 规范：key 直接标注在 template 上]
<template>
  <dl>
    <template v-for="field in fields" :key="field.id">
      <dt>{{ field.label }}</dt>
      <dd>{{ field.value }}</dd>
    </template>
  </dl>
</template>
```

:::

## `typeAware` 与 Prettier 协同说明

- **`vue.typeAware` 启用条件**：默认 `false`，此时 `parserOptions.projectService = false`，无需为 `.vue` 配置 `tsconfig` 即可快速检查。开启 `typeAware: true` 后，请确认项目 `tsconfig.json` 的 `include` 已覆盖 `src/**/*.vue`；若有未纳入项目的零散脚本，一并在 `typescript.allowDefaultProject` 中放行
- **Prettier 零冲突协同**：当同时设置 `vue: true` 与 `prettier: true` 时，`createPrettierConfig` 会自动将 `**/*.vue` 纳入 `eslint-config-prettier`（`${prefix}/prettier-compat`）与 `eslint-plugin-prettier`（`${prefix}/prettier`）的匹配范围，自动关闭 `vue/html-indent`、`vue/max-attributes-per-line` 等冲突的排版规则，并统一交由 Prettier 格式化
- **共享 Prettier 配置**：可以在仓库根目录放置 `prettier.config.mjs`，直接 `export { default } from '@qwqo/eslint-plugin-karin/prettier'`，确保 CLI 与编辑器保存格式化保持一致

## 真实过检工程样板

仓库 `examples/vue3-prettier/` 提供了一套完整通过校验的 Vue 3 + TypeScript + Prettier 任务看板样板，包含视图页、筛选栏组件、优先级标签组件、Composable 与领域类型定义。请前往 [Vue 3.5 + Prettier 样板拆解](/showcase/vue3-prettier) 查看逐文件源码分析

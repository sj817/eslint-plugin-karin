# 对象字面量属性排序 perfectionist/sort-objects

| 属性 | 说明 |
| :--- | :--- |
| 规则 ID | `perfectionist/sort-objects` |
| 来源插件 | `eslint-plugin-perfectionist`（`recommended-natural`） |
| 默认级别 | `off`（`sortObjects: true` 时为 `error`） |
| 自动修复 | 支持 |
| 关联配置项 | `sortObjects`、`vue` |

## 规则说明

`perfectionist/sort-objects` 强制运行时对象字面量（`const obj = { ... }`）的键名按自然字母序排列

在 `src/configs/perfectionist.ts` 中，该规则**默认关闭**。因为运行时对象的键顺序经常承载业务展示顺序、配置项阅读逻辑、表单字段顺序或序列化协议约定，全局强排容易带来干扰与意外 diff。有强一致性需求的团队可通过 `sortObjects: true` 按需开启

## 正反例对比

::: code-group

```ts [❌ 修复前（启用 sortObjects: true 时）]
export const defaultConfig = {
  timeout: 3000,
  baseUrl: 'https://api.example.com',
  retries: 2,
  debug: false,
}
```

```ts [✅ eslint --fix 后]
export const defaultConfig = {
  baseUrl: 'https://api.example.com',
  debug: false,
  retries: 2,
  timeout: 3000,
}
```

:::

## 自定义与覆写

通过 `defineConfig({ sortObjects: true })` 即可一键开启：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  sortObjects: true,
})
```

若只想在特定目录（如 i18n 文案映射表、静态字典文件）强制排序，可保持 `sortObjects: false` 并在 flat config 末尾按目录启用：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  sortObjects: false,
}).concat({
  files: ['src/locales/**/*.ts'],
  rules: {
    'perfectionist/sort-objects': ['error', { type: 'natural' }],
  },
})
```

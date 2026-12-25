# `unicorn/filename-case`

按团队约定统一源码文件名的大小写风格，支持字符串简写、单对象规则以及按目录拆分的规则数组三种配置形态

| 属性 | 值 |
| :--- | :--- |
| 默认级别 | 关闭（按需开启） |
| 自动修复 | 不支持（涉及文件系统重命名与引用路径更新） |
| 所属配置块 | `karin/filename-case`（多条规则时为 `karin/filename-case-1` 等） |
| 开关选项 | `unicorn.filenameCase`（默认未设置） |

## 规则说明

不同技术栈对文件命名习惯差异较大（例如普通工具模块偏好 `kebabCase`，React / Vue 组件常使用 `pascalCase`），因此 `@qwqo/eslint-plugin-karin` 默认不强制限制文件名大小写。当你通过 `unicorn.filenameCase` 显式传入配置时，`src/configs/unicorn.ts` 中的 `buildFilenameCaseConfigs` 会将其归一化为一个或多个独立配置块

支持的风格值（`FilenameCaseStyle`）包括：

- `camelCase`：小驼峰，如 `userService.ts`
- `kebabCase`：短横线，如 `user-service.ts`
- `pascalCase`：大驼峰，如 `UserCard.tsx`
- `snakeCase`：下划线，如 `user_service.ts`

## 配置方式

### 字符串简写

为全部 `JS_TS_FILES` 指定单一命名风格

```ts
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  unicorn: {
    filenameCase: 'kebabCase',
  },
})
```

### 单对象配置

通过 `cases` 同时允许多个风格，或通过 `files` 与 `ignore` 缩小作用范围与豁免文件名正则

```ts
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  unicorn: {
    filenameCase: {
      cases: {
        camelCase: true,
        kebabCase: true,
      },
      ignore: [String.raw`^README\.md$`, String.raw`\.d\.ts$`],
    },
  },
})
```

### 分目录数组配置

面向组件与工具函数混编的前端工程，可为不同目录分别指定风格。数组长度大于 1 时，生成的配置块名称会自动编号为 `karin/filename-case-1`、`karin/filename-case-2`

```ts
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  unicorn: {
    filenameCase: [
      {
        case: 'pascalCase',
        files: ['src/components/**/*.{tsx,vue}'],
      },
      {
        case: 'kebabCase',
        files: ['src/utils/**/*.{ts,js}'],
      },
    ],
  },
})
```

## 对比示例

假设已配置 `filenameCase: 'kebabCase'`：

::: code-group

```text [❌ 违规文件名]
src/utils/dateHelper.ts
src/utils/String_Format.ts
```

```text [✅ 规范文件名]
src/utils/date-helper.ts
src/utils/string-format.ts
```

:::

::: tip 与 Vue 文件的配合
`FilenameCaseRule.files` 未指定时默认仅匹配 `JS_TS_FILES`。如果需要约束 `.vue` 文件名，请显式在 `files` 中包含 `**/*.vue`
:::

## 相关链接

- [Unicorn 41 条全量索引](/rules/unicorn)
- [规则体系总览](/rules/overview)

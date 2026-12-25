# 禁止无法解析的导入路径 import-x/no-unresolved

| 属性 | 说明 |
| :--- | :--- |
| 规则 ID | `import-x/no-unresolved` |
| 来源插件 | `eslint-plugin-import-x`（配合 `eslint-import-resolver-typescript`） |
| 默认级别 | `error` |
| 自动修复 | 不支持 |
| 关联配置项 | `typescript`、`typescript.projects` |

## 规则说明

`import-x/no-unresolved` 校验每一条 `import`、`export ... from`、`require()` 等模块引用能否被解析为真实的磁盘文件或已安装的依赖包。它会在编辑阶段立即拦截路径拼写错误、文件移动后残留的死链、漏装的依赖包以及失效的路径别名

在 `@qwqo/eslint-plugin-karin` 中，`src/configs/imports.ts` 会在 `JS_TS_FILES`（`**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}`）上默认启用该规则。当 `typescript` 未显式设为 `false` 时，预设会额外在 `TS_FILES` 上通过 `createTypeScriptImportResolver` 注册 `import-x/resolver-next` 解析器：

- `alwaysTryTypes: true`：即使目标包仅提供类型声明入口（如 `@types/*` 或纯 `types` 导出字段），也会主动尝试解析其类型路径
- `noWarnOnMultipleProjects: true`：在 Monorepo 或多 `tsconfig.json` 仓库中保持静默，避免重复告警
- `project`：透传 `typescript.projects` 参数，用于显式指定多个子包的 `tsconfig.json` 路径以提升路径别名解析准确度

## 正反例对比

::: code-group

```ts [❌ 违规写法]
// 相对路径拼写错误或文件已删除
import { formatDate } from './utils/formt-date'

// 路径别名在 tsconfig.json 中未定义或未纳入 resolver project 列表
import { loadConfig } from '@/config/missing'

// 未安装的第三方包
import { parse } from 'uninstalled-pkg'
```

```ts [✅ 规范写法]
import { formatDate } from './utils/format-date'
import { loadConfig } from '@/config/env'
import { parse } from 'yaml'
```

:::

## 自定义与覆写

在 Monorepo 或包含多个独立 `tsconfig.json` 的工程中，建议通过 `typescript.projects` 显式列出配置路径：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  typescript: {
    projects: ['tsconfig.json', 'packages/*/tsconfig.json'],
  },
})
```

若某些运行时虚拟模块（如构建工具注入的 `virtual:*`）无法被静态解析器识别，可在 flat config 末尾按需添加 `ignore` 模式：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  // 其他预设选项
}).concat({
  rules: {
    'import-x/no-unresolved': ['error', { ignore: ['^virtual:'] }],
  },
})
```

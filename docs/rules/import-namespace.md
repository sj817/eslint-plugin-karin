# 校验命名空间导入属性 import-x/namespace

| 属性 | 说明 |
| :--- | :--- |
| 规则 ID | `import-x/namespace` |
| 来源插件 | `eslint-plugin-import-x` |
| 默认级别 | `error` |
| 自动修复 | 不支持 |
| 关联配置项 | `typescript`、`typescript.projects` |

## 规则说明

`import-x/namespace` 校验通过命名空间导入（`import * as utils from './utils'`）访问的成员属性是否确实存在于目标模块导出的命名空间中。它同样支持检查深层成员访问与解构赋值（如 `const { missing } = utils`），防止因目标模块增删导出而引发运行时 `undefined` 调用

该规则由 `src/configs/imports.ts` 中的 `importConfigs.recommended` 默认在 `JS_TS_FILES` 上以 `error` 级别开启，并借助 `eslint-import-resolver-typescript` 解析 TypeScript 模块与路径别名

## 正反例对比

假设 `./utils.ts` 仅导出了 `trimText` 与 `padText`：

::: code-group

```ts [❌ 违规写法]
import * as utils from './utils'

// trimEndText 不存在于 ./utils 的导出成员中
const result = utils.trimEndText('hello  ')

// 解构访问同样会被拦截
const { formatText } = utils
```

```ts [✅ 规范写法]
import * as utils from './utils'

const result = utils.trimText('hello  ')
const { padText } = utils
```

:::

## 自定义与覆写

当第三方包使用复杂的动态导出或计算属性时，可按需开启 `allowComputed: true`（仅放行无法静态求值的计算属性访问）或在特定文件关闭：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig().concat({
  rules: {
    'import-x/namespace': ['error', { allowComputed: true }],
  },
})
```

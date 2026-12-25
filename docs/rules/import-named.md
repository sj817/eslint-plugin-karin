# 校验具名导入存在性 import-x/named

| 属性 | 说明 |
| :--- | :--- |
| 规则 ID | `import-x/named` |
| 来源插件 | `eslint-plugin-import-x` |
| 默认级别 | JS 文件 `error` / TS 文件 `off` |
| 自动修复 | 不支持 |
| 关联配置项 | `typescript` |

## 规则说明

`import-x/named` 检查每一条具名导入（`import { foo } from './bar'`）所引用的标识符，是否确实在目标模块中以具名方式导出。这能在运行时报错前及时发现符号重命名残留、拼写错误或误将默认导出当作具名导出引用的问题

在 `@qwqo/eslint-plugin-karin` 中，`src/configs/imports.ts` 采用按语言分工的策略：

- 在 **JavaScript 文件**（`.js`、`.mjs`、`.cjs`、`.jsx`）中通过 `importConfigs.recommended` 默认开启 `error` 级别检查
- 在 **TypeScript 文件**（`.ts`、`.mts`、`.cts`、`.tsx`）中通过 `importConfigs.typescript` 显式关闭（`off`），由 TypeScript 编译器自身的类型系统承担更精确的导出符号校验，避免重复扫描 AST 与误报纯类型再导出

## 正反例对比

假设 `./math.js` 仅导出了 `add` 与 `subtract` 两个函数：

::: code-group

```js [❌ 违规写法]
// sub 在目标模块中并不存在
import { add, sub } from './math.js'

console.log(add(1, 2), sub(3, 1))
```

```js [✅ 规范写法]
import { add, subtract } from './math.js'

console.log(add(1, 2), subtract(3, 1))
```

:::

## 自定义与覆写

对于纯 JS 项目或希望在 TS 文件中也额外强制开启该检查的场景，可以在 flat config 末尾追加覆写块；若某个动态生成的 CommonJS 模块无法被静态分析，也可针对特定文件关闭：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig().concat({
  files: ['src/legacy/**/*.js'],
  rules: {
    'import-x/named': 'off',
  },
})
```

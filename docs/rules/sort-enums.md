# 枚举成员自然排序 perfectionist/sort-enums

| 属性 | 说明 |
| :--- | :--- |
| 规则 ID | `perfectionist/sort-enums` |
| 来源插件 | `eslint-plugin-perfectionist`（`recommended-natural`） |
| 默认级别 | `error` |
| 自动修复 | 支持 |
| 关联配置项 | `vue` |

## 规则说明

`perfectionist/sort-enums` 强制 TypeScript `enum` 枚举成员按自然字母序排列。对于显式赋值（如 `Ok = 200` 或字符串字面量枚举），排序完全安全且便于快速查阅

> [!WARNING]
> 若使用**隐式自增数字枚举**（未显式写 `= 0`、`= 1`），自动重排会改变枚举成员在运行时的实际数值，进而破坏持久化数据或跨端协议兼容性。建议对外枚举一律显式赋字面量值，或在确实依赖声明顺序的枚举上局部关闭本规则

## 正反例对比

::: code-group

```ts [❌ 修复前]
export enum HttpStatus {
  NotFound = 404,
  BadRequest = 400,
  Ok = 200,
}

export enum LogLevel {
  Warn = 'warn',
  Debug = 'debug',
  Info = 'info',
  Error = 'error',
}
```

```ts [✅ eslint --fix 后]
export enum HttpStatus {
  BadRequest = 400,
  NotFound = 404,
  Ok = 200,
}

export enum LogLevel {
  Debug = 'debug',
  Error = 'error',
  Info = 'info',
  Warn = 'warn',
}
```

:::

## 自定义与覆写

如果项目大量使用数值语义明确的枚举并希望按数值升序而非键名排序，可改用 `sortByValue: 'always'`（具体选项以当前安装的 `eslint-plugin-perfectionist` 版本为准），或在特定文件关闭该规则：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig().concat({
  files: ['src/protocol/**/*.ts'],
  rules: {
    'perfectionist/sort-enums': 'off',
  },
})
```

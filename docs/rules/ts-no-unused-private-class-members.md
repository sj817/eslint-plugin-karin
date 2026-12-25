# 禁止未使用的私有类成员 `@typescript-eslint/no-unused-private-class-members`

| 项目 | 说明 |
| --- | --- |
| 规则 ID | `@typescript-eslint/no-unused-private-class-members` |
| 是否需要类型感知 | 是（基于 `projectService`） |
| 默认级别 | `error` |
| 自动修复 | 否 |
| 关联配置项 | `typescript.typeAware`、`typescript.allowDefaultProject`、`typescript.tsconfigRootDir`、`typescript.overrides` |

## 规则说明

本规则在 `**/*.{ts,mts,cts,tsx}` 文件中替代原生 ESLint 规则 `no-unused-private-class-members`（预设已将原生规则设为 `'off'`）

原生规则仅能识别 ECMAScript 私有字段语法（`#field`、`#method()`），而本规则同时支持 TypeScript 的 `private` 访问修饰符成员与 `#private` 私有成员，并结合类型信息精准判断私有字段、访问器与方法是否在类内部真正被读取或调用，避免死代码堆积

## 正反例对比

::: code-group

```ts [❌ 错误示例]
class Counter {
  private unusedCount = 0
  #unusedFlag = false

  private unusedHelper() {
    return 'never called'
  }

  public getValue() {
    return 1
  }
}
```

```ts [✅ 正确示例]
class Counter {
  private count = 0
  #enabled = true

  private format() {
    return `${this.count}`
  }

  public getValue() {
    return this.#enabled ? this.format() : '0'
  }
}
```

:::

## 自定义与覆写

通过 `typescript.overrides` 可按需调整或关闭本规则：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  typescript: {
    overrides: {
      '@typescript-eslint/no-unused-private-class-members': 'warn',
    },
  },
})
```

当设置 `typescript: { typeAware: false }` 时，本规则会随类型感知配置块一并关闭；若仍希望检查 `#private` 原生私有成员，可在 `overrides` 中重新开启原生规则：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  typescript: {
    typeAware: false,
    overrides: {
      'no-unused-private-class-members': 'error',
    },
  },
})
```

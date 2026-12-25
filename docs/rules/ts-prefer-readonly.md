# 私有成员优先标记为 readonly `@typescript-eslint/prefer-readonly`

| 项目 | 说明 |
| --- | --- |
| 规则 ID | `@typescript-eslint/prefer-readonly` |
| 是否需要类型感知 | 是（基于 `projectService`） |
| 默认级别 | `error` |
| 自动修复 | 是 |
| 关联配置项 | `typescript.typeAware`、`typescript.allowDefaultProject`、`typescript.tsconfigRootDir`、`typescript.overrides` |

## 规则说明

本规则在 `**/*.{ts,mts,cts,tsx}` 文件中生效（配置块名称 `${prefix}/typed`），检测类中的私有成员（含 `private` 修饰符成员与 `#private` 私有字段）

如果某个私有属性从未在构造函数之外被重新赋值，规则会报错并支持自动修复为其添加 `readonly` 修饰符，从而明确表达该属性的不可变意图，降低状态被意外篡改的风险

## 正反例对比

::: code-group

```ts [❌ 错误示例]
class ApiClient {
  private baseUrl: string
  #timeout = 5000

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  public getConfig() {
    return { baseUrl: this.baseUrl, timeout: this.#timeout }
  }
}
```

```ts [✅ 正确示例]
class ApiClient {
  private readonly baseUrl: string
  readonly #timeout = 5000

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  public getConfig() {
    return { baseUrl: this.baseUrl, timeout: this.#timeout }
  }
}
```

:::

## 自定义与覆写

通过 `typescript.overrides` 可仅检查内联 Lambda 回调或直接调整错误级别：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  typescript: {
    overrides: {
      '@typescript-eslint/prefer-readonly': 'warn',
    },
  },
})
```

当禁用类型感知检查时，本规则也会自动关闭：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  typescript: {
    typeAware: false,
  },
})
```

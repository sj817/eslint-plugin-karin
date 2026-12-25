# 类成员空行 `@stylistic/lines-between-class-members`

| 规则 ID | 来源插件 | 默认级别 | 自动修复 | 关联配置项 |
| --- | --- | --- | --- | --- |
| `@stylistic/lines-between-class-members` | `@stylistic`（`karin/layout`） | `error` | 是 | 无（通过规则覆写调整） |

## 规则说明

在 `karin/layout` 配置块中，该规则被配置为仅针对类方法（`method`）强制上下留白，并开启重载豁免：

- **`{ blankLine: 'always', prev: '*', next: 'method' }`**：类方法之前的任意成员与该方法之间必须保留空行
- **`{ blankLine: 'always', prev: 'method', next: '*' }`**：类方法之后的任意成员与该方法之间必须保留空行
- **`{ exceptAfterOverload: true }`**：允许 TypeScript 方法重载签名与其实现紧密排列，不强行插入空行

同时，连续的类字段（属性）声明之间不会被强制插入空行，从而让类顶部属性列表保持紧凑，而方法体之间清晰分段

## 正反例对比

::: code-group

```ts [❌ 违规]
class Service {
  private readonly name = 'karin'
  start() {
    console.log(this.name)
  }
  stop() {
    console.log('stopped')
  }
}
```

```ts [✅ 规范 / --fix 后]
class Service {
  private readonly name = 'karin'
  private readonly version = '1.0'

  start() {
    console.log(this.name)
  }

  stop() {
    console.log('stopped')
  }

  parse(input: string): string
  parse(input: number): number
  parse(input: string | number) {
    return input
  }
}
```

:::

## 自定义与覆写

可在配置数组末尾追加规则覆写块，调整类成员之间的空行策略或关闭检查：

```js
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default [
  ...defineConfig(),
  {
    rules: {
      '@stylistic/lines-between-class-members': ['error', 'always', { exceptAfterSingleLine: true }],
    },
  },
]
```

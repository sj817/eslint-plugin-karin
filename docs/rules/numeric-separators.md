# 数字字面量分隔符 `unicorn/numeric-separators-style`

| 规则 ID | 来源插件 | 默认级别 | 自动修复 | 关联配置项 |
| --- | --- | --- | --- | --- |
| `unicorn/numeric-separators-style` | `eslint-plugin-unicorn`（`karin/unicorn`） | `error` | 是 | `numericSeparators` |

## 规则说明

默认配置下（`numericSeparators: false`），`karin/unicorn` 会显式启用该规则，并将 `number`、`hexadecimal`、`binary` 与 `octal` 四类进制的 `minimumDigits` 设为 `Number.MAX_SAFE_INTEGER`（同时开启 `onlyIfContainsSeparator: true`）

这一设计的效果是：**默认禁用数字下划线分隔符**（如 `30_000`），并可通过 `--fix` 自动修复为完整数字 `30000`，避免同一仓库内出现 `30000` 与 `30_000` 混用，也方便全局搜索端口、超时毫秒数或错误码等常量

当团队明确偏好使用下划线提升大数字可读性时，传入 `numericSeparators: true` 即可关闭该限制

## 正反例对比

::: code-group

```ts [❌ 违规]
const timeout = 30_000
const maxSize = 1_048_576
const mask = 0xff_00
const bits = 0b1010_0101
```

```ts [✅ 规范 / --fix 后]
const timeout = 30000
const maxSize = 1048576
const mask = 0xff00
const bits = 0b10100101
```

:::

## 自定义与覆写

通过 `defineConfig` 的 `numericSeparators` 选项可直接放行数字下划线分隔符：

```js
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  numericSeparators: true,
})
```

如需反过来**强制**大数字必须添加分隔符，可在关闭默认选项后通过 `unicorn.overrides` 自行配置规则参数：

```js
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  numericSeparators: true,
  unicorn: {
    overrides: {
      'unicorn/numeric-separators-style': ['error', { minimumDigits: 5 }],
    },
  },
})
```

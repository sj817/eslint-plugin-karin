# 类成员修饰符排序 `@typescript-eslint/member-ordering`

| 项目 | 说明 |
| --- | --- |
| 规则 ID | `@typescript-eslint/member-ordering` |
| 是否需要类型感知 | 否 |
| 默认级别 | `error` |
| 自动修复 | 否 |
| 关联配置项 | `typescript`、`typescript.overrides` |

## 规则说明

本规则在 `**/*.{ts,mts,cts,tsx}` 文件中生效（配置块名称 `${prefix}/class-members`），不依赖 TypeScript 类型服务，即使设置 `typescript: { typeAware: false }` 仍会保持启用

`@qwqo/eslint-plugin-karin` 预设仅约束类的索引签名、字段与构造函数的 7 级排列顺序，不强制方法（method）的先后次序，以便开发者按业务阅读顺序组织方法：

1. `signature`：索引签名（如 `[key: string]: unknown`）
2. `static-field`：静态字段
3. `public-instance-field`：公共实例字段
4. `protected-instance-field`：受保护实例字段
5. `private-instance-field`：TypeScript 私有实例字段（`private`）
6. `#private-instance-field`：ECMAScript 私有实例字段（`#`）
7. `constructor`：构造函数

将字段按访问级别与静态/实例属性集中置顶，能够在阅读类定义时一眼看清全部状态契约，并确保构造函数之前已完成字段声明归类

## 正反例对比

::: code-group

```ts [❌ 错误示例]
class UserService {
  constructor(private readonly db: Database) {}

  #cache = new Map<string, string>()
  private timeout = 3000
  protected retries = 2
  public name = 'user'
  static version = '1.0.0'
}
```

```ts [✅ 正确示例]
class UserService {
  static version = '1.0.0'

  public name = 'user'
  protected retries = 2
  private timeout = 3000
  #cache = new Map<string, string>()

  constructor(private readonly db: Database) {}
}
```

:::

## 自定义与覆写

通过 `typescript.overrides` 可按项目规范调整成员顺序或关闭本规则：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  typescript: {
    overrides: {
      // 关闭默认成员排序
      '@typescript-eslint/member-ordering': 'off',
    },
  },
})
```

如需在默认 7 级基础上追加方法排序，也可在 `typescript.overrides` 中传入自定义数组：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  typescript: {
    overrides: {
      '@typescript-eslint/member-ordering': [
        'error',
        {
          default: [
            'signature',
            'static-field',
            'public-instance-field',
            'protected-instance-field',
            'private-instance-field',
            '#private-instance-field',
            'constructor',
            'public-instance-method',
            'protected-instance-method',
            'private-instance-method',
          ],
        },
      ],
    },
  },
})
```

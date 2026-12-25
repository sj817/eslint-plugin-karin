# 类成员自然排序 perfectionist/sort-classes

| 属性 | 说明 |
| :--- | :--- |
| 规则 ID | `perfectionist/sort-classes` |
| 来源插件 | `eslint-plugin-perfectionist`（`recommended-natural`） |
| 默认级别 | `error` |
| 自动修复 | 支持 |
| 关联配置项 | `typescript`、`vue` |

## 规则说明

`perfectionist/sort-classes` 对类内部的静态属性、实例属性、构造函数、getter/setter 以及方法按分组与自然字母序排列，确保大型服务类与控制器类的结构稳定一致

### 与 `@typescript-eslint/member-ordering` 的协同

在 `@qwqo/eslint-plugin-karin` 中，这两个规则分工协作：

- `src/configs/typescript.ts` 中的 `@typescript-eslint/member-ordering` 约束**类顶部成员的访问修饰符大分组顺序**：`signature` -> `static-field` -> `public-instance-field` -> `protected-instance-field` -> `private-instance-field` -> `#private-instance-field` -> `constructor`
- `src/configs/perfectionist.ts` 中的 `perfectionist/sort-classes` 负责各分组内部及方法成员的自然字母序排列

> [!TIP]
> 在同时启用这两条规则时，若某些类的字段顺序与 `perfectionist/sort-classes` 默认分组存在冲突，可通过 `groups` 对齐 `@typescript-eslint/member-ordering` 的顺序，或二选一由团队统一约定

## 正反例对比

::: code-group

```ts [❌ 修复前]
export class UserService {
  private readonly repo: UserRepo
  public readonly name = 'user'

  constructor(repo: UserRepo) {
    this.repo = repo
  }

  public remove(id: string) {
    return this.repo.delete(id)
  }

  public findById(id: string) {
    return this.repo.get(id)
  }
}
```

```ts [✅ eslint --fix 后]
export class UserService {
  public readonly name = 'user'
  private readonly repo: UserRepo

  constructor(repo: UserRepo) {
    this.repo = repo
  }

  public findById(id: string) {
    return this.repo.get(id)
  }

  public remove(id: string) {
    return this.repo.delete(id)
  }
}
```

:::

## 自定义与覆写

可在 flat config 末尾覆写 `perfectionist/sort-classes` 的 `groups` 配置，以精确匹配项目的类成员组织规范：

```ts [eslint.config.ts]
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig().concat({
  rules: {
    'perfectionist/sort-classes': [
      'error',
      {
        groups: [
          'index-signature',
          'static-property',
          'property',
          'protected-property',
          'private-property',
          'constructor',
          'method',
        ],
        type: 'natural',
      },
    ],
  },
})
```

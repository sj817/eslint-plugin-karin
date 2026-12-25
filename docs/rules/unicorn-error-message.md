# `unicorn/error-message`

强制构造内置 `Error`（含 `TypeError`、`RangeError` 等子类）时传入非空的错误消息，确保异常堆栈与线上告警具备最基本的上下文线索

| 属性 | 值 |
| :--- | :--- |
| 默认级别 | `error` |
| 自动修复 | 不支持（需要开发者结合业务场景填写有意义的提示文案） |
| 所属配置块 | `karin/unicorn` |
| 覆盖选项 | `unicorn.overrides` |

## 规则说明

`throw new Error()` 或 `new Error('')` 产生的异常实例只有堆栈行号、没有任何描述文本，在日志聚合平台与错误上报中排查成本极高。开启本规则可在提交阶段直接拦截空错误消息，以及空字符串或纯空白字面量消息

## 对比示例

::: code-group

```ts [❌ 违规写法]
throw new Error()
throw new Error('')
throw new TypeError()
```

```ts [✅ 规范写法]
throw new Error('配置文件缺少必填字段 port')
throw new TypeError('端口号必须为正整数')
```

:::

## 常见场景

- 参数校验失败：说明哪个字段非法以及预期类型或范围
- 外部接口或 I/O 失败：包含操作名称、目标资源标识或关键状态码
- `AggregateError`：同样需要提供汇总错误描述，说明整组失败操作的上下文

## 相关链接

- [unicorn/throw-new-error](/rules/unicorn-throw-new-error)
- [Unicorn 41 条全量索引](/rules/unicorn)
- [规则体系总览](/rules/overview)

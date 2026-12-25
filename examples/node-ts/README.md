# Node.js + TypeScript 服务端样板

本样板演示 `@qwqo/eslint-plugin-karin` 在纯 TypeScript 后端/工具库场景下的全格式校验能力：

- 严格具名导出（`strictExports: true`）与 JSDoc 参数契约（`jsdoc: true`）
- `package.json` 顶层字段与依赖字母序自动排序
- `tsconfig.json` JSONC 注释放行、`config/service.yaml` 与 `config/runtime.toml` 校验
- `tests/helper.test.ts` Vitest 测试治理

## 运行检查

```bash
pnpm run lint
```

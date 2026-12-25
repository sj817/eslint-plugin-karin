# Vue 3.5 + Prettier 样板

本样板展示 `@qwqo/eslint-plugin-karin` 在 Vue 3.5 单文件组件与内置 Prettier 双引擎协同场景下的规范：

- `vue: true` 与 `prettier: true` 零冲突协同，并通过 `prettier.config.mjs` 复用子路径导出
- `package.json` 顶层字段与依赖字母序排序
- `tsconfig.json` JSONC 注释放行与 `tests/taskFilter.test.ts` Vitest 治理

## 运行检查

```bash
pnpm run lint
```

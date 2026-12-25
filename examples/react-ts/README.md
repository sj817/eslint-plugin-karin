# React 19 + TypeScript 样板

本样板展示 `@qwqo/eslint-plugin-karin` 在现代 React 19 前端工程中的完整配置：

- `react: true` 同步启用 `@eslint-react`、`eslint-plugin-react-hooks` 与 `eslint-plugin-react-refresh`
- `css: true` 启用官方 `@eslint/css` 校验 `src/styles/member.css`
- `package.json` 键序与依赖排序、`tsconfig.json` JSONC 与 `tests/member.test.ts` Vitest 治理

## 运行检查

```bash
pnpm run lint
```

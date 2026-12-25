/**
 * 构建配置
 * @description 使用 tsdown 输出主包、prettier 子路径与 CLI 的 ESM/CJS 产物，并将纯 JS 轻量插件内联进构建产物
 */

import { defineConfig } from 'tsdown'

export default defineConfig({
  clean: true,
  deps: {
    alwaysBundle: [
      '@eslint/json',
      '@eslint/markdown',
      'eslint-config-flat-gitignore',
      'eslint-config-prettier',
      'eslint-plugin-perfectionist',
      'eslint-plugin-react-refresh',
      'eslint-plugin-regexp',
      'eslint-plugin-toml',
      'eslint-plugin-yml',
      'globals',
    ],
    onlyBundle: false,
  },
  dts: true,
  entry: ['src/index.ts', 'src/prettier.ts', 'src/cli.ts'],
  format: ['esm'],
  outDir: 'dist',
  platform: 'node',
  target: 'node20',
})

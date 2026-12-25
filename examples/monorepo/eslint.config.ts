/**
 * 全栈多包 Monorepo ESLint 配置原型
 * @description 演示内部包分组、前端子目录独立注入浏览器环境、严格具名导出及子目录文件名规范
 */

import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig(
  {
    browser: ['apps/web/**/*.{ts,tsx,vue}', 'packages/ui/**/*.{ts,tsx,vue}'],
    ignoreRootConfigs: true,
    ignores: ['apps/legacy/**'],
    internalPattern: ['^@acme/'],
    react: {
      files: ['apps/admin/**/*.{jsx,tsx}'],
    },
    statementPadding: ['packages/shared/**/*.ts'],
    strictExports: {
      files: ['packages/**/*.ts'],
    },
    typescript: {
      projects: ['tsconfig.json', 'apps/*/tsconfig.json', 'packages/*/tsconfig.json'],
      tsconfigRootDir: import.meta.dirname,
    },
    unicorn: {
      filenameCase: [
        { case: 'camelCase', files: ['packages/shared/src/**/*.ts'] },
      ],
    },
    vue: {
      files: ['apps/web/**/*.vue'],
    },
  },
  {
    files: ['packages/protocol/src/**/*.ts'],
    name: 'acme/protocol-snake-case',
    rules: {
      camelcase: 'off',
    },
  },
)

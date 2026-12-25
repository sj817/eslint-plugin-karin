/**
 * 仓库自检 ESLint 配置
 * @description 直接使用当前仓库导出的 defineConfig 校验自身源码与测试套件
 */

import { defineConfig } from './src/index'

import type { Linter } from 'eslint'

const config: Linter.Config[] = defineConfig({
  complexity: 10,
  ignores: ['examples/**', 'docs/.vitepress/cache/**', 'docs/.vitepress/dist/**'],
  strictExports: {
    ignores: ['**/*.config.{ts,mts}', 'docs/.vitepress/**', 'src/index.ts', 'src/prettier.ts'],
  },
  typescript: {
    allowDefaultProject: ['docs/.vitepress/*.mts', 'docs/.vitepress/theme/*.ts'],
    tsconfigRootDir: import.meta.dirname,
  },
  unicorn: {
    filenameCase: [
      { case: 'camelCase', files: ['src/**/*.ts'] },
    ],
  },
}, {
  files: ['docs/.vitepress/theme/index.ts'],
  name: 'karin/vitepress-css-order',
  rules: {
    '@qwqo/karin/smart-imports': 'off',
  },
})

export default config

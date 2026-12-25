/**
 * Vue 3 + TypeScript + Prettier 前端工程 ESLint 配置原型
 * @description 开启 Vue 3 单文件组件支持与内置 Prettier 格式化协同
 */

import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  internalPattern: ['^@/'],
  prettier: true,
  vue: true,
})

/**
 * React + TypeScript 前端工程 ESLint 配置原型
 * @description 开启浏览器全局变量与 @eslint-react + react-hooks 校验
 */

import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  browser: true,
  internalPattern: ['^@/'],
  react: true,
})

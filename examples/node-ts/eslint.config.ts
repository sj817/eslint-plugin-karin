/**
 * Node.js + TypeScript 服务端工程 ESLint 配置原型
 * @description 开启内部别名分组与严格具名导出约束
 */

import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  complexity: 10,
  internalPattern: ['^@app/'],
  strictExports: true,
})

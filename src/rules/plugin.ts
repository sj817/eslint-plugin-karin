/**
 * 内置自定义 AST 规则统一插件对象
 * @description 汇总 concise-guard、smart-imports 与 smart-exports，供各扁平配置层共享同一插件引用
 */

import { conciseGuardRule } from './conciseGuard'
import { smartExportsRule } from './smartExports'
import { smartImportsRule } from './smartImports'

import type { ESLint } from 'eslint'

/**
 * 内部规则共享插件实例
 */
export const karinRulesPlugin: ESLint.Plugin = {
  meta: {
    name: '@qwqo/eslint-plugin-karin',
    version: '0.1.2',
  },
  rules: {
    'concise-guard': conciseGuardRule,
    'smart-exports': smartExportsRule,
    'smart-imports': smartImportsRule,
  },
}

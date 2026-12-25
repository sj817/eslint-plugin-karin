/**
 * Vue 3 单文件组件规则构建器
 * @description 集成 eslint-plugin-vue 与 vue-eslint-parser，支持 script setup、TypeScript 内嵌解析与模板最佳实践
 */

import globals from 'globals'
import process from 'node:process'
import pluginVue from 'eslint-plugin-vue'
import vueParser from 'vue-eslint-parser'
import { plugins as neostandardPlugins } from 'neostandard'

import { VUE_FILES } from '../constants'

import type { Linter } from 'eslint'
import type { KarinEslintOptions, TypeScriptOptions, VueOptions } from '../types'

/**
 * 归一化 eslint-plugin-vue 的官方扁平推荐集并绑定目标文件范围
 * @param prefix 配置名称前缀
 * @param files Vue 文件匹配列表
 * @returns 归一化后的预设配置块数组
 */
const buildVuePresetConfigs = (prefix: string, files: string[]): Linter.Config[] =>
  (pluginVue.configs['flat/recommended'] as Linter.Config[]).map((item, index) => ({
    ...item,
    ...(item.rules || item.languageOptions ? { files: item.files ?? files } : {}),
    name: item.name ?? `${prefix}/vue-preset-${index + 1}`,
  }))

/**
 * 构建 Vue 单文件组件的内嵌解析器选项
 * @param hasTs 是否开启 TypeScript
 * @param vueOpts Vue 配置项
 * @param tsOpts TypeScript 配置项
 * @returns parserOptions 对象
 */
const buildVueParserOptions = (
  hasTs: boolean,
  vueOpts: VueOptions,
  tsOpts: TypeScriptOptions,
): Record<string, unknown> => {
  const parserOptions: Record<string, unknown> = {
    ecmaVersion: 'latest',
    extraFileExtensions: ['.vue'],
    sourceType: 'module',
  }

  if (!hasTs) return parserOptions

  parserOptions.parser = neostandardPlugins['typescript-eslint'].parser

  if (!vueOpts.typeAware) {
    parserOptions.projectService = false

    return parserOptions
  }

  const allowList = tsOpts.allowDefaultProject

  parserOptions.projectService = allowList && allowList.length > 0
    ? { allowDefaultProject: allowList }
    : true
  parserOptions.tsconfigRootDir = tsOpts.tsconfigRootDir ?? process.cwd()

  return parserOptions
}

/**
 * 构建 Vue 3 业务调优规则集
 * @param hasTs 是否开启 TypeScript
 * @param vueOpts Vue 配置项
 * @returns 规则映射表
 */
const buildVueRules = (hasTs: boolean, vueOpts: VueOptions): Linter.RulesRecord => ({
  ...(hasTs ? { 'no-undef': 'off' } : {}),
  'no-unused-vars': 'off',
  'vue/block-order': [
    'error',
    { order: vueOpts.blockOrder ?? [['script', 'template'], 'style'] },
  ],
  'vue/component-api-style': ['error', ['script-setup', 'composition']],
  'vue/define-macros-order': [
    'error',
    { order: ['defineOptions', 'defineProps', 'defineEmits', 'defineSlots'] },
  ],
  'vue/html-indent': ['error', 2],
  'vue/html-self-closing': [
    'error',
    {
      html: { component: 'always', normal: 'never', void: 'always' },
      math: 'always',
      svg: 'always',
    },
  ],
  'vue/max-attributes-per-line': [
    'error',
    { multiline: { max: 1 }, singleline: { max: 3 } },
  ],
  'vue/multi-word-component-names': vueOpts.multiWordComponentNames ? 'error' : 'off',
  'vue/no-v-html': 'warn',
  'vue/padding-line-between-blocks': ['error', 'always'],
  'vue/prefer-true-attribute-shorthand': 'error',
  ...vueOpts.overrides,
})

/**
 * 构建 Vue 3 单文件组件配置块
 * @param options 全局配置选项
 * @returns ESLint 扁平配置数组
 */
export const createVueConfig = (options: KarinEslintOptions = {}): Linter.Config[] => {
  if (!options.vue) return []

  const prefix = options.prefix ?? 'karin'
  const hasTs = options.typescript !== false
  const vueOpts: VueOptions = typeof options.vue === 'object' ? options.vue : {}
  const tsOpts: TypeScriptOptions = typeof options.typescript === 'object' ? options.typescript : {}
  const files = vueOpts.files ?? VUE_FILES

  return [
    ...buildVuePresetConfigs(prefix, files),
    {
      files,
      languageOptions: {
        ...(vueOpts.browser === false ? {} : { globals: globals.browser }),
        parser: vueParser as Linter.Parser,
        parserOptions: buildVueParserOptions(hasTs, vueOpts, tsOpts),
      },
      name: `${prefix}/vue`,
      rules: buildVueRules(hasTs, vueOpts),
    },
  ]
}

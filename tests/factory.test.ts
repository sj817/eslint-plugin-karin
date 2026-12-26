/**
 * 配置工厂与预设模块结构测试
 * @description 验证 defineConfig 各功能开关、前缀命名、Prettier 辅助函数与插件导出契约
 */

import { describe, expect, it } from 'vitest'

import { DEFAULT_PRETTIER_OPTIONS, defineConfig, definePrettierConfig, karin, plugin } from '../src/index'

describe('defineConfig 配置工厂', () => {
  it('默认生成基础、导入、排序、Unicorn 与 TypeScript 配置块', () => {
    const configs = defineConfig()
    const names = configs.map(item => item.name).filter(Boolean)

    expect(karin).toBe(defineConfig)
    expect(names).toContain('karin/ignores')
    expect(names).toContain('karin/retained-rules')
    expect(names).toContain('karin/layout')
    expect(names).toContain('karin/imports-recommended')
    expect(names).toContain('karin/imports-typescript')
    expect(names).toContain('karin/perfectionist')
    expect(names).toContain('karin/smart-order')
    expect(names).toContain('karin/unicorn')
    expect(names).toContain('karin/class-members')
    expect(names).toContain('karin/project-service')
    expect(names).toContain('karin/typed')
    expect(names).toContain('karin/json')
    expect(names).toContain('karin/jsonc')
    expect(names).toContain('karin/json5')
    expect(names).toContain('karin/markdown')
    expect(names).toContain('karin/yaml-1')
    expect(names).not.toContain('karin/react')
    expect(names).not.toContain('karin/vue')
    expect(names).not.toContain('karin/prettier')
    expect(names).not.toContain('karin/strict-exports')

    const retained = configs.find(item => item.name === 'karin/retained-rules')

    expect(retained?.rules?.complexity).toEqual(['warn', 12])
  })

  it('支持按需开启 Vue 3、React、Browser、StrictExports 与 Prettier', () => {
    const configs = defineConfig({
      browser: ['apps/web/**/*.ts'],
      prefix: 'custom',
      prettier: true,
      react: true,
      statementPadding: ['packages/tools/**/*.ts'],
      strictExports: true,
      unicorn: {
        filenameCase: [
          { case: 'camelCase', files: ['packages/tools/**/*.ts'] },
        ],
      },
      vue: true,
    })

    const names = configs.map(item => item.name).filter(Boolean)

    expect(names).toContain('custom/browser')
    expect(names).toContain('custom/react')
    expect(names).toContain('custom/react-hooks')
    expect(names).toContain('custom/vue')
    expect(names).toContain('custom/strict-exports')
    expect(names).toContain('custom/prettier-compat')
    expect(names).toContain('custom/prettier')
    expect(names).toContain('custom/statement-padding')
    expect(names).toContain('custom/filename-case')
  })

  it('支持关闭 TypeScript 与 Unicorn 模块并追加用户自定义覆盖层', () => {
    const configs = defineConfig(
      {
        typescript: false,
        unicorn: false,
      },
      {
        name: 'user/custom-override',
        rules: { 'no-console': 'warn' },
      },
    )

    const names = configs.map(item => item.name).filter(Boolean)

    expect(names).not.toContain('karin/unicorn')
    expect(names).not.toContain('karin/class-members')
    expect(names).not.toContain('karin/typed')
    expect(names.at(-1)).toBe('user/custom-override')
  })

  it('导出标准插件对象与 Prettier 配置生成函数', () => {
    expect(plugin.meta?.name).toBe('@qwqo/eslint-plugin-karin')
    expect(plugin.rules).toHaveProperty('smart-imports')
    expect(plugin.rules).toHaveProperty('smart-exports')
    expect(plugin.configs).toHaveProperty('recommended')
    expect(plugin.configs).toHaveProperty('vue')
    expect(plugin.configs).toHaveProperty('react')
    expect(plugin.configs).toHaveProperty('prettier')
    expect(plugin.configs).toHaveProperty('library')

    const customPrettier = definePrettierConfig({ printWidth: 120 })

    expect(customPrettier.semi).toBe(false)
    expect(customPrettier.singleQuote).toBe(true)
    expect(customPrettier.printWidth).toBe(120)
    expect(DEFAULT_PRETTIER_OPTIONS.trailingComma).toBe('all')
  })

  it('支持通过 gitignore.unignore 动态覆盖 .gitignore 与默认忽略路径', () => {
    const configs = defineConfig({
      gitignore: {
        strict: false,
        unignore: ['temp/debug.ts', '!dist/check.js'],
      },
    })
    const ignoresBlock = configs.find(item => item.name === 'karin/ignores')

    expect(ignoresBlock?.ignores?.slice(-2)).toEqual(['!temp/debug.ts', '!dist/check.js'])
  })

  it('在编辑器运行态（isInEditor: true）自动挂载编辑器友好覆盖块', () => {
    const editorConfigs = defineConfig({ isInEditor: true })
    const ciConfigs = defineConfig({ isInEditor: false })

    expect(editorConfigs.some(item => item.name === 'karin/in-editor')).toBe(true)
    expect(ciConfigs.some(item => item.name === 'karin/in-editor')).toBe(false)
  })

  it('TypeScript 模式下关闭冗余 import-x 静态规则并支持 typeAwareIgnores 豁免', () => {
    const configs = defineConfig({
      typescript: {
        overrides: { '@typescript-eslint/no-explicit-any': 'warn' },
        typeAwareIgnores: ['**/*.config.{ts,mts,cts}', '**/e2e/**'],
      },
    })

    const tsImports = configs.find(item => item.name === 'karin/imports-typescript')
    const projectService = configs.find(item => item.name === 'karin/project-service')
    const typed = configs.find(item => item.name === 'karin/typed')
    const typeTests = configs.find(item => item.name === 'karin/type-tests')
    const tsOverrides = configs.find(item => item.name === 'karin/typescript-overrides')

    expect(tsImports?.rules?.['import-x/default']).toBe('off')
    expect(tsImports?.rules?.['import-x/namespace']).toBe('off')
    expect(tsImports?.rules?.['import-x/no-named-as-default-member']).toBe('off')
    expect(projectService?.ignores).toEqual(['**/*.config.{ts,mts,cts}', '**/e2e/**'])
    expect(typed?.ignores).toEqual(['**/*.config.{ts,mts,cts}', '**/e2e/**'])
    expect(typeTests?.ignores).toEqual(['**/*.config.{ts,mts,cts}', '**/e2e/**'])
    expect(tsOverrides?.rules?.['@typescript-eslint/no-explicit-any']).toBe('warn')
  })
})

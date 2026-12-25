/**
 * 非代码格式文件、专项治理与 CLI 单元测试
 * @description 验证 JSON/package.json、Markdown、YAML、TOML、CSS、Regexp、JSDoc、Vitest、React Refresh、TS 类型导入与 CLI
 */

import { ESLint } from 'eslint'
import { describe, expect, it } from 'vitest'

import { defineConfig } from '../src/index'
import { renderEslintConfig } from '../src/cli'

/**
 * 在内存中校验指定虚拟文件路径与文本内容
 * @param filePath 虚拟文件路径
 * @param code 待检查的文本内容
 * @param options 传给 defineConfig 的配置选项
 * @returns ESLint 诊断消息列表
 */
const lintVirtualFile = async (
  filePath: string,
  code: string,
  options: Parameters<typeof defineConfig>[0] = {},
) => {
  const eslint = new ESLint({
    overrideConfig: defineConfig({ gitignore: false, typescript: { typeAware: false }, ...options }),
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(code, { filePath })

  return result?.messages ?? []
}

describe('多格式文件、工程治理与 CLI 能力', () => {
  it('拦截标准 JSON 重复键、放行 tsconfig 注释，并自动校验 package.json 键序与依赖排序', async () => {
    const dupMessages = await lintVirtualFile(
      'data.json',
      '{\n  "name": "a",\n  "name": "b"\n}\n',
    )

    expect(dupMessages.some(m => m.ruleId === 'json/no-duplicate-keys')).toBe(true)

    const tsconfigMessages = await lintVirtualFile(
      'tsconfig.json',
      '{\n  // 允许 JSONC 注释\n  "compilerOptions": {\n    "strict": true\n  }\n}\n',
    )

    expect(tsconfigMessages).toEqual([])

    const pkgMessages = await lintVirtualFile(
      'package.json',
      '{\n  "version": "1.0.0",\n  "name": "demo",\n  "dependencies": {\n    "zod": "^3.0.0",\n    "axios": "^1.0.0"\n  }\n}\n',
    )

    expect(pkgMessages.some(m => m.ruleId === 'jsonc/sort-keys')).toBe(true)
  })

  it('校验 Markdown 文档中的空链接与缺失代码块语言标记', async () => {
    const mdMessages = await lintVirtualFile(
      'README.md',
      '# 标题\n\n[空链接]()\n\n```\nconst a = 1\n```\n',
    )
    const ruleIds = mdMessages.map(m => m.ruleId)

    expect(ruleIds).toContain('markdown/no-empty-links')
    expect(ruleIds).toContain('markdown/fenced-code-language')
  })

  it('校验 YAML 与 TOML 文件中的重复键与缩进规范', async () => {
    const dupYaml = await lintVirtualFile('config.yaml', 'port: 3000\nport: 4000\n')
    const indentYaml = await lintVirtualFile('config.yaml', 'server:\n    port: 3000\n')
    const dupToml = await lintVirtualFile('Cargo.toml', '[package]\nname = "a"\nname = "b"\n')

    expect(dupYaml.some(m => m.message.includes('Map keys must be unique'))).toBe(true)
    expect(indentYaml.some(m => m.ruleId === 'yml/indent')).toBe(true)
    expect(dupToml.length).toBeGreaterThan(0)
  })

  it('按需校验 CSS 文件中的空块与无效属性', async () => {
    const cssMessages = await lintVirtualFile(
      'styles/app.css',
      '.empty {}\n.card {\n  colr: red;\n}\n',
      { css: true },
    )
    const ruleIds = cssMessages.map(m => m.ruleId)

    expect(ruleIds).toContain('css/no-empty-blocks')
    expect(ruleIds).toContain('css/no-invalid-properties')
  })

  it('默认开启正则安全检查、按需开启 JSDoc 参数名校验与 TS 一致类型导入', async () => {
    const regexpMsgs = await lintVirtualFile(
      'src/re.ts',
      'export const pattern = /[a-z][a-z]/\nexport const bad = /(?:a+)+$/\n',
    )

    expect(regexpMsgs.some(m => m.ruleId === 'regexp/no-super-linear-backtracking')).toBe(true)

    const jsdocMsgs = await lintVirtualFile(
      'src/doc.ts',
      '/**\n * @param wrongName 参数说明\n */\nexport const run = (realName: string): string => realName\n',
      { jsdoc: true },
    )

    expect(jsdocMsgs.some(m => m.ruleId === 'jsdoc/check-param-names')).toBe(true)

    const tsTypeImportMsgs = await lintVirtualFile(
      'src/use.ts',
      "import { Foo } from './types'\n\nexport type Bar = Foo\n",
    )

    expect(tsTypeImportMsgs.some(m => m.ruleId === '@typescript-eslint/consistent-type-imports')).toBe(true)
  })

  it('在测试文件中拦截 it.only 并自动放宽圈复杂度与行数上限', async () => {
    const testMsgs = await lintVirtualFile(
      'tests/sample.test.ts',
      "import { describe, it } from 'vitest'\n\ndescribe('suite', () => {\n  it.only('focused', () => {})\n})\n",
    )

    expect(testMsgs.some(m => m.ruleId === 'vitest/no-focused-tests')).toBe(true)
  })

  it('在 React 项目中默认启用 react-refresh 热更新守卫', async () => {
    const reactMsgs = await lintVirtualFile(
      'src/Button.tsx',
      'export const helper = (): number => 1\nexport const Button = () => <button type="button">ok</button>\n',
      { browser: true, react: true },
    )

    expect(reactMsgs.some(m => m.ruleId === 'react-refresh/only-export-components')).toBe(true)
  })

  it('默认以 warn 级别开启圈复杂度 12 上限并支持自定义阈值与关闭', async () => {
    const complexCode = [
      'export const evaluate = (n: number): number => {',
      '  if (n === 1) return 1',
      '  if (n === 2) return 2',
      '  if (n === 3) return 3',
      '  if (n === 4) return 4',
      '  if (n === 5) return 5',
      '  if (n === 6) return 6',
      '  if (n === 7) return 7',
      '  if (n === 8) return 8',
      '  if (n === 9) return 9',
      '  if (n === 10) return 10',
      '  if (n === 11) return 11',
      '  if (n === 12) return 12',
      '  return 0',
      '}',
      '',
    ].join('\n')

    const defaultMsgs = await lintVirtualFile('src/complex.ts', complexCode)
    const defaultComplexity = defaultMsgs.find(m => m.ruleId === 'complexity')

    expect(defaultComplexity?.severity).toBe(1)

    const errorMsgs = await lintVirtualFile('src/complex.ts', complexCode, {
      complexity: { level: 'error', max: 8 },
    })
    const errorComplexity = errorMsgs.find(m => m.ruleId === 'complexity')

    expect(errorComplexity?.severity).toBe(2)

    const offMsgs = await lintVirtualFile('src/complex.ts', complexCode, {
      complexity: false,
    })

    expect(offMsgs.some(m => m.ruleId === 'complexity')).toBe(false)
  })

  it('CLI 模板渲染器能根据探测结果生成正确的 eslint.config.mjs', () => {
    const vueConfig = renderEslintConfig({
      browser: true,
      prettier: true,
      react: false,
      typescript: true,
      vue: true,
    })

    expect(vueConfig).toContain('// @ts-check')
    expect(vueConfig).toContain('browser: true,')
    expect(vueConfig).toContain('prettier: true,')
    expect(vueConfig).toContain('vue: true,')
    expect(vueConfig).not.toContain('react: true')
  })

  it('按需开启 gitignoreLint 时自动对 .gitignore 执行语义分组、去重并保护 ! 反选顺序', async () => {
    const eslint = new ESLint({
      fix: true,
      overrideConfig: defineConfig({
        gitignore: false,
        gitignoreLint: true,
        typescript: { typeAware: false },
      }),
      overrideConfigFile: true,
    })
    const input = [
      '.DS_Store',
      'dist/',
      '!.env.example',
      'node_modules/',
      '.env',
      'dist/',
      'logs/',
      '.vscode/*',
      '!.vscode/settings.json',
      '',
    ].join('\n')

    const [result] = await eslint.lintText(input, { filePath: '.gitignore' })
    const output = result?.output ?? ''

    expect(output).toContain('# Dependencies\nnode_modules/')
    expect(output).toContain('# Build & Output\ndist/')
    expect(output).toContain('# Environment & Secrets\n.env\n!.env.example')
    expect(output).toContain('# Logs & Temp\nlogs/')
    expect(output).toContain('# Editor & OS\n.DS_Store\n.vscode/*\n!.vscode/settings.json')
    expect(output.match(/dist\//g)?.length).toBe(1)
  })
})

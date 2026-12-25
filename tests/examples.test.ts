/**
 * 真实工程样板集（examples/）全量全格式过检测试
 * @description 对 Node、React 19、Vue 3 + Prettier 与 Monorepo 四个完整多文件样板工程运行真实 ESLint 全格式扫描，确保零错误零警告
 */

import path from 'node:path'
import { ESLint } from 'eslint'
import process from 'node:process'
import { describe, expect, it } from 'vitest'

import { defineConfig } from '../src/index'

const ROOT_DIR = process.cwd()

/**
 * 格式化 ESLint 结果列表为可读的诊断行
 * @param results ESLint 扫描结果列表
 * @returns 诊断消息数组
 */
const formatDiagnostics = (results: ESLint.LintResult[]): string[] =>
  results.flatMap(r =>
    r.messages.map(m => `${path.basename(r.filePath)}:${m.line} [${m.ruleId ?? 'parse'}] ${m.message}`),
  )

describe('examples 真实全格式样本库全量校验', () => {
  it('examples/node-ts 全套服务端样本（TS/JSDoc/YAML/TOML/JSON/MD/Vitest）0 报错 0 警告', async () => {
    const cwd = path.join(ROOT_DIR, 'examples/node-ts')
    const eslint = new ESLint({
      cwd,
      overrideConfig: defineConfig({
        complexity: { level: 'error', max: 10 },
        gitignore: false,
        internalPattern: ['^@app/'],
        jsdoc: true,
        strictExports: true,
        typescript: { typeAware: false },
      }, {
        rules: {
          'import-x/no-unresolved': 'off',
        },
      }),
      overrideConfigFile: true,
    })

    const results = await eslint.lintFiles([
      'src/**/*.ts',
      'tests/**/*.ts',
      'config/**/*.{yaml,toml}',
      'package.json',
      'tsconfig.json',
      'README.md',
    ])

    expect(results.length).toBeGreaterThanOrEqual(11)
    expect(formatDiagnostics(results)).toEqual([])
  })

  it('examples/react-ts 全套 React 19 + Hooks + Refresh + CSS 样本 0 报错 0 警告', async () => {
    const cwd = path.join(ROOT_DIR, 'examples/react-ts')
    const eslint = new ESLint({
      cwd,
      overrideConfig: defineConfig({
        browser: true,
        css: true,
        gitignore: false,
        internalPattern: ['^@/'],
        react: true,
        typescript: { typeAware: false },
      }, {
        rules: {
          'import-x/no-unresolved': 'off',
        },
      }),
      overrideConfigFile: true,
    })

    const results = await eslint.lintFiles([
      'src/**/*.{ts,tsx,css}',
      'tests/**/*.ts',
      'package.json',
      'tsconfig.json',
      'README.md',
    ])

    expect(results.length).toBeGreaterThanOrEqual(10)
    expect(formatDiagnostics(results)).toEqual([])
  })

  it('examples/vue3-prettier 全套 Vue 3 + Composable + Prettier 样本 0 报错 0 警告', async () => {
    const cwd = path.join(ROOT_DIR, 'examples/vue3-prettier')
    const eslint = new ESLint({
      cwd,
      overrideConfig: defineConfig({
        gitignore: false,
        internalPattern: ['^@/'],
        prettier: true,
        typescript: { typeAware: false },
        vue: true,
      }, {
        rules: {
          'import-x/no-unresolved': 'off',
        },
      }),
      overrideConfigFile: true,
    })

    const results = await eslint.lintFiles([
      'src/**/*.{ts,vue}',
      'tests/**/*.ts',
      'package.json',
      'tsconfig.json',
      'README.md',
    ])

    expect(results.length).toBeGreaterThanOrEqual(9)
    expect(formatDiagnostics(results)).toEqual([])
  })

  it('examples/monorepo 全套工作区配置（JSON/JSONC/YAML/MD）0 报错 0 警告', async () => {
    const cwd = path.join(ROOT_DIR, 'examples/monorepo')
    const eslint = new ESLint({
      cwd,
      overrideConfig: defineConfig({
        gitignore: false,
        typescript: { typeAware: false },
      }),
      overrideConfigFile: true,
    })

    const results = await eslint.lintFiles([
      'package.json',
      'pnpm-workspace.yaml',
      'tsconfig.base.json',
      'README.md',
    ])

    expect(results.length).toBe(4)
    expect(formatDiagnostics(results)).toEqual([])
  })
})

#!/usr/bin/env node
/**
 * @qwqo/eslint-plugin-karin 一键初始化 CLI
 * @description 自动探测当前项目的 TypeScript、Vue、React 与 Prettier 依赖，生成 eslint.config.mjs 与可选 VS Code 配置
 */

import path from 'node:path'
import process from 'node:process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

/**
 * 项目环境探测结果
 */
export interface DetectedProjectFeatures {
  /** 是否需要浏览器全局变量 */
  browser: boolean
  /** 是否检测到 Prettier */
  prettier: boolean
  /** 是否检测到 React */
  react: boolean
  /** 是否检测到 TypeScript */
  typescript: boolean
  /** 是否检测到 Vue */
  vue: boolean
}

/**
 * 读取指定目录 package.json 中的全部依赖键集合
 * @param cwd 目标项目目录
 * @returns 依赖名称集合
 */
const readDependencyNames = (cwd: string): Set<string> => {
  const pkgPath = path.join(cwd, 'package.json')

  if (!existsSync(pkgPath)) return new Set()

  try {
    const raw = JSON.parse(readFileSync(pkgPath, 'utf8')) as Record<string, unknown>
    const names = new Set<string>()
    const groups = ['dependencies', 'devDependencies', 'peerDependencies']

    for (const group of groups) {
      const bucket = raw[group]

      if (!bucket || typeof bucket !== 'object') continue

      for (const key of Object.keys(bucket as Record<string, unknown>)) {
        names.add(key)
      }
    }

    return names
  } catch {
    return new Set()
  }
}

/**
 * 自动探测目标项目的技术栈特征
 * @param cwd 目标项目目录
 * @returns 技术栈特征对象
 */
export const detectProjectFeatures = (cwd: string): DetectedProjectFeatures => {
  const deps = readDependencyNames(cwd)
  const vue = deps.has('vue') || deps.has('nuxt') || deps.has('vitepress')
  const react = deps.has('react') || deps.has('next')
  const typescript = existsSync(path.join(cwd, 'tsconfig.json')) || deps.has('typescript')
  const prettier = deps.has('prettier') ||
    existsSync(path.join(cwd, '.prettierrc')) ||
    existsSync(path.join(cwd, '.prettierrc.json')) ||
    existsSync(path.join(cwd, 'prettier.config.mjs'))

  return {
    browser: vue || react,
    prettier,
    react,
    typescript,
    vue,
  }
}

/**
 * 根据探测结果渲染 eslint.config.mjs 文件内容
 * @param features 技术栈特征对象
 * @returns 生成的配置文件源码
 */
export const renderEslintConfig = (features: DetectedProjectFeatures): string => {
  const lines: string[] = []

  if (features.browser) lines.push('  browser: true,')
  if (features.prettier) lines.push('  prettier: true,')
  if (features.react) lines.push('  react: true,')
  if (!features.typescript) lines.push('  typescript: false,')
  if (features.vue) lines.push('  vue: true,')

  const body = lines.length > 0
    ? `defineConfig({\n${lines.join('\n')}\n})`
    : 'defineConfig()'

  return [
    '// @ts-check',
    "import { defineConfig } from '@qwqo/eslint-plugin-karin'",
    '',
    `export default ${body}`,
    '',
  ].join('\n')
}

/**
 * 写入 VS Code 保存自动修复配置
 * @param cwd 目标项目目录
 * @param dryRun 是否仅预览不写入
 */
const writeVscodeSettings = (cwd: string, dryRun: boolean): void => {
  const dir = path.join(cwd, '.vscode')
  const settingsPath = path.join(dir, 'settings.json')
  const snippet = {
    'editor.codeActionsOnSave': {
      'source.fixAll.eslint': 'explicit',
      'source.organizeImports': 'never',
    },
    'editor.formatOnSave': false,
    'eslint.rules.customizations': [
      { fixable: true, rule: 'style/*', severity: 'off' },
      { fixable: true, rule: '@stylistic/*', severity: 'off' },
      { fixable: true, rule: 'prettier/prettier', severity: 'off' },
      { fixable: true, rule: '@qwqo/karin/smart-imports', severity: 'off' },
      { fixable: true, rule: '@qwqo/karin/smart-exports', severity: 'off' },
      { fixable: true, rule: '@qwqo/karin/concise-guard', severity: 'off' },
      { fixable: true, rule: 'perfectionist/*', severity: 'off' },
      { fixable: true, rule: 'jsonc/sort-keys', severity: 'off' },
      { fixable: true, rule: 'yml/*', severity: 'off' },
    ],
    'eslint.useFlatConfig': true,
    'eslint.validate': [
      'javascript',
      'javascriptreact',
      'typescript',
      'typescriptreact',
      'vue',
      'json',
      'jsonc',
      'json5',
      'markdown',
      'yaml',
      'toml',
      'css',
    ],
    'prettier.enable': false,
  }

  let merged: Record<string, unknown> = snippet

  if (existsSync(settingsPath)) {
    try {
      const existing = JSON.parse(readFileSync(settingsPath, 'utf8')) as Record<string, unknown>

      merged = { ...existing, ...snippet }
    } catch {
      merged = snippet
    }
  }

  const content = `${JSON.stringify(merged, null, 2)}\n`

  if (dryRun) {
    process.stdout.write(`\n[dry-run] .vscode/settings.json:\n${content}`)

    return
  }

  mkdirSync(dir, { recursive: true })
  writeFileSync(settingsPath, content, 'utf8')
  process.stdout.write('已写入 .vscode/settings.json\n')
}

/**
 * 打印 CLI 使用帮助
 */
const printHelp = (): void => {
  process.stdout.write([
    '用法: npx @qwqo/eslint-plugin-karin [选项]',
    '',
    '选项:',
    '  --force     覆盖已存在的 eslint.config.mjs',
    '  --vscode    同步生成 .vscode/settings.json 保存自动修复配置',
    '  --dry-run   仅预览生成结果，不写入磁盘',
    '  -h, --help  显示帮助信息',
    '',
  ].join('\n'))
}

/**
 * CLI 主入口函数
 * @param argv 命令行参数列表
 * @param cwd 目标工作目录
 */
export const runCli = (argv: string[] = process.argv.slice(2), cwd: string = process.cwd()): void => {
  if (argv.includes('-h') || argv.includes('--help')) {
    printHelp()

    return
  }

  const force = argv.includes('--force')
  const dryRun = argv.includes('--dry-run')
  const withVscode = argv.includes('--vscode')
  const features = detectProjectFeatures(cwd)
  const configText = renderEslintConfig(features)
  const targetPath = path.join(cwd, 'eslint.config.mjs')

  if (dryRun) {
    process.stdout.write(`[dry-run] eslint.config.mjs:\n${configText}`)
  } else if (existsSync(targetPath) && !force) {
    process.stdout.write('已存在 eslint.config.mjs，如需覆盖请追加 --force 参数\n')
  } else {
    writeFileSync(targetPath, configText, 'utf8')
    process.stdout.write('已生成 eslint.config.mjs\n')
  }

  if (withVscode) {
    writeVscodeSettings(cwd, dryRun)
  }
}

const entryArg = process.argv[1]

if (entryArg && (entryArg.endsWith('cli.mjs') || entryArg.endsWith('cli.cjs') || entryArg.endsWith('cli.ts'))) {
  runCli()
}

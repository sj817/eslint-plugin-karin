/**
 * ESLint 规则检测与自动修复端到端测试
 * @description 通过 ESLint Node API 实测三段式智能导入金字塔、两段式重导出、同源合并、多行置底、副作用置顶、Vue 3、React 与 Prettier 协同
 */

import { ESLint } from 'eslint'
import process from 'node:process'
import { describe, expect, it } from 'vitest'

import { defineConfig } from '../src/index'

import type { KarinEslintOptions } from '../src/index'

/**
 * 创建内存态 ESLint 实例
 * @param options 配置工厂参数
 * @param fix 是否开启自动修复
 * @returns ESLint 实例
 */
const createLinter = (options: KarinEslintOptions = {}, fix = false): ESLint =>
  new ESLint({
    cwd: process.cwd(),
    fix,
    overrideConfig: defineConfig({
      typescript: { typeAware: false },
      ...options,
    }),
    overrideConfigFile: true,
  })

describe('ESLint 规则实测与 --fix 黄金校验', () => {
  it('按 [副作用置顶] -> [node: + 第三方] -> [内部包 + 相对路径] -> [type] 三段金字塔重排并支持多行置底', async () => {
    const eslint = createLinter(
      {
        internalPattern: ['^@app/'],
        typescript: { typeAware: false },
      },
      true,
    )

    const messyCode = [
      "import type { Zebra, Alpha } from './types'",
      "import { helper } from './helper'",
      "import './init-second'",
      "import path from 'path'",
      'import {',
      '  alphaTool,',
      '  betaTool,',
      '  gammaTool,',
      "} from './tools'",
      "import { readFile } from 'fs/promises'",
      "import { createLogger } from '@app/logger'",
      "import 'reflect-metadata'",
      "import { parse } from 'yaml'",
      "import type {} from '@app/augment'",
      '',
      'export const run = (input: Alpha | Zebra): string => {',
      '  void readFile',
      '  void path',
      '  void parse',
      '  void createLogger',
      '  void alphaTool',
      '  void betaTool',
      '  void gammaTool',
      '  return helper(String(input))',
      '}',
      '',
    ].join('\n')

    const [result] = await eslint.lintText(messyCode, { filePath: 'src/demo.ts' })
    const output = result.output ?? messyCode

    const expectedHeader = [
      "import './init-second'",
      "import 'reflect-metadata'",
      '',
      "import path from 'node:path'",
      "import { parse } from 'yaml'",
      "import { readFile } from 'node:fs/promises'",
      '',
      "import { helper } from './helper'",
      "import { createLogger } from '@app/logger'",
      'import {',
      '  alphaTool,',
      '  betaTool,',
      '  gammaTool,',
      "} from './tools'",
      '',
      "import type {} from '@app/augment'",
      "import type { Alpha, Zebra } from './types'",
    ].join('\n')

    expect(output.startsWith(expectedHeader)).toBe(true)
  })

  it('同源重复 import 自动合并去重，且避免合并默认与具名 import type 触发 TS1363', async () => {
    const eslint = createLinter({}, true)

    const duplicateImports = [
      "import type DefaultCfg from './types'",
      "import { second } from './utils'",
      "import mainFn from './utils'",
      "import type { UnitLifetime, Beta, Unit, Alpha } from './types'",
      "import { first } from './utils'",
      '',
      'export const check = (cfg: DefaultCfg, pair: [Alpha, Beta, Unit, UnitLifetime]): string =>',
      '  mainFn(first, second, String(cfg), String(pair))',
      '',
    ].join('\n')

    const [result] = await eslint.lintText(duplicateImports, { filePath: 'src/merge.ts' })
    const output = result.output ?? duplicateImports

    const expectedHeader = [
      "import mainFn, { first, second } from './utils'",
      '',
      "import type DefaultCfg from './types'",
      "import type { Alpha, Beta, Unit, UnitLifetime } from './types'",
    ].join('\n')

    expect(output.startsWith(expectedHeader)).toBe(true)
  })

  it('重导出按 [全部值重导出] -> [export type] 两段正金字塔排列，彻底消除孤行空行与沙漏轮廓', async () => {
    const eslint = createLinter(
      {
        internalPattern: ['^@/'],
        typescript: { typeAware: false },
      },
      true,
    )

    const awkwardExports = [
      "export { EventEmitter } from 'node:events'",
      '',
      "export { parse as parseYaml } from 'yaml'",
      '',
      "export { createClient } from '@/client'",
      '',
      "export { runTask } from './runner'",
      "export { unloadPlugin } from './plugin'",
      "export { loadPlugin } from './plugin'",
      '',
      "export type { RunnerOptions, PluginContext } from './types'",
      '',
    ].join('\n')

    const [result] = await eslint.lintText(awkwardExports, { filePath: 'src/index.ts' })
    const output = result.output ?? awkwardExports

    const expected = [
      "export { runTask } from './runner'",
      "export { createClient } from '@/client'",
      "export { parse as parseYaml } from 'yaml'",
      "export { EventEmitter } from 'node:events'",
      "export { loadPlugin, unloadPlugin } from './plugin'",
      '',
      "export type { PluginContext, RunnerOptions } from './types'",
      '',
    ].join('\n')

    expect(output).toBe(expected)
  })

  it('同长度导入按 node: -> 第三方 -> 内部包 -> 相对路径 的语义权重稳定兜底', async () => {
    const eslint = createLinter(
      {
        internalPattern: ['^@app/'],
        typescript: { typeAware: false },
      },
      true,
    )

    const equalLengthCode = [
      "import { b } from './ab/c'",
      "import { a } from '@app/a'",
      "import { d } from 'yaml'",
      "import { c } from 'node:os'",
      '',
      'export const sum = [a, b, c, d].length',
      '',
    ].join('\n')

    const [result] = await eslint.lintText(equalLengthCode, { filePath: 'src/tie.ts' })
    const output = result.output ?? equalLengthCode

    const expectedHeader = [
      "import { d } from 'yaml'",
      "import { c } from 'node:os'",
      '',
      "import { a } from '@app/a'",
      "import { b } from './ab/c'",
    ].join('\n')

    expect(output.startsWith(expectedHeader)).toBe(true)

    const sameLenExternal = [
      "import { d } from 'zzzzzzz'",
      "import { c } from 'node:os'",
      '',
      'export const pair = [c, d]',
      '',
    ].join('\n')

    const [tieResult] = await eslint.lintText(sameLenExternal, { filePath: 'src/tie2.ts' })
    const tieOutput = tieResult.output ?? sameLenExternal

    expect(tieOutput.startsWith("import { c } from 'node:os'\nimport { d } from 'zzzzzzz'")).toBe(true)

    const crlfOrdered = [
      "import { defineConfig } from '@qwqo/eslint-plugin-karin'",
      '',
      "import type { Linter } from 'eslint'",
      'export const ok = defineConfig',
      'export type { Linter }',
      '',
    ].join('\r\n')

    const [crlfResult] = await eslint.lintText(crlfOrdered, { filePath: 'src/crlf.ts' })

    expect(crlfResult.messages.filter(m => m.ruleId?.startsWith('@qwqo/karin/'))).toHaveLength(0)
  })

  it('自动去除数字字面量中的下划线分隔符', async () => {
    const eslint = createLinter({}, true)
    const input = 'export const timeout = 30_000\nexport const mask = 0xff_00\n'

    const [result] = await eslint.lintText(input, { filePath: 'src/numbers.ts' })

    expect(result.output).toBe('export const timeout = 30000\nexport const mask = 0xff00\n')
  })

  it('Unicorn 精选白名单能捕获真实并发与引用 Bug，且对常见业务写法零误报', async () => {
    const eslint = createLinter()

    const buggyCode = [
      'export const bad = async (a: Promise<number>, b: Promise<number>): Promise<number[]> => {',
      '  const matrix = new Array(3).fill([])',
      '  void matrix',
      '  return await Promise.all([await a, await b])',
      '}',
      '',
    ].join('\n')

    const [buggyResult] = await eslint.lintText(buggyCode, { filePath: 'src/buggy.ts' })
    const ruleIds = buggyResult.messages.map(msg => msg.ruleId)

    expect(ruleIds).toContain('unicorn/no-array-fill-with-reference-type')
    expect(ruleIds).toContain('unicorn/no-await-in-promise-methods')

    const cleanBusinessCode = [
      'export const processItems = (items: string[]): null | string => {',
      '  const output: string[] = []',
      '',
      '  items.forEach(item => {',
      '    output.push(item)',
      '  })',
      '',
      '  return output.length > 0 ? output[0] ?? null : null',
      '}',
      '',
    ].join('\n')

    const [cleanResult] = await eslint.lintText(cleanBusinessCode, { filePath: 'src/business.ts' })

    expect(cleanResult.errorCount).toBe(0)
  })

  it('strictExports 拦截默认导出与 export *，但自动豁免配置文件与 .vue 文件', async () => {
    const eslint = createLinter({
      strictExports: true,
      typescript: { typeAware: false },
      vue: true,
    })

    const badModule = "export * from './sub'\nconst value = 1\nexport default value\n"
    const [badResult] = await eslint.lintText(badModule, { filePath: 'src/lib.ts' })
    const ruleIds = badResult.messages.map(msg => msg.ruleId)

    expect(ruleIds).toContain('import-x/no-default-export')
    expect(ruleIds).toContain('no-restricted-syntax')

    const configModule = 'const cfg = { port: 3000 }\nexport default cfg\n'
    const [configResult] = await eslint.lintText(configModule, { filePath: 'vite.config.ts' })
    const configRuleIds = configResult.messages.map(msg => msg.ruleId)

    expect(configRuleIds).not.toContain('import-x/no-default-export')
  })

  it('支持 Vue 3 <script setup lang="ts"> 与模板指令规则校验', async () => {
    const eslint = createLinter({
      typescript: { typeAware: false },
      vue: true,
    })

    const validVue = [
      '<script setup lang="ts">',
      "import { ref } from 'vue'",
      '',
      'const props = defineProps<{ title: string }>()',
      'const count = ref(0)',
      '</script>',
      '',
      '<template>',
      '  <div>',
      '    <h1>{{ props.title }}</h1>',
      '    <button type="button" @click="count += 1">',
      '      {{ count }}',
      '    </button>',
      '  </div>',
      '</template>',
      '',
    ].join('\n')

    const [validResult] = await eslint.lintText(validVue, { filePath: 'src/App.vue' })

    expect(validResult.errorCount).toBe(0)

    const invalidVue = [
      '<script setup lang="ts">',
      'const list = [1, 2, 3]',
      '</script>',
      '',
      '<template>',
      '  <ul>',
      '    <li v-for="item in list">',
      '      {{ item }}',
      '    </li>',
      '  </ul>',
      '</template>',
      '',
    ].join('\n')

    const [invalidResult] = await eslint.lintText(invalidVue, { filePath: 'src/List.vue' })
    const ruleIds = invalidResult.messages.map(msg => msg.ruleId)

    expect(ruleIds).toContain('vue/require-v-for-key')
  })

  it('支持 React TSX 与 Hooks 规则校验', async () => {
    const eslint = createLinter({
      browser: true,
      react: true,
      typescript: { typeAware: false },
    })

    const invalidTsx = [
      "import { useState } from 'react'",
      '',
      "import type { ReactElement } from 'react'",
      '',
      'export const BadList = ({ flag, items }: { flag: boolean, items: string[] }): ReactElement => {',
      '  if (flag) {',
      '    useState(0)',
      '  }',
      '  return (',
      '    <ul>',
      '      {items.map(item => <li>{item}</li>)}',
      '    </ul>',
      '  )',
      '}',
      '',
    ].join('\n')

    const [result] = await eslint.lintText(invalidTsx, { filePath: 'src/BadList.tsx' })
    const ruleIds = result.messages.map(msg => msg.ruleId)

    expect(ruleIds).toContain('react-hooks/rules-of-hooks')
    expect(ruleIds).toContain('@eslint-react/no-missing-key')
  })

  it('开启 prettier: true 后自动格式化并消除与 @stylistic 的规则冲突', async () => {
    const eslint = createLinter(
      {
        prettier: true,
        typescript: { typeAware: false },
      },
      true,
    )

    const unformatted = 'export function greet(name: string): string { return "hello " + name; }\n'
    const [result] = await eslint.lintText(unformatted, { filePath: 'src/greet.ts' })
    const output = result.output ?? unformatted

    expect(output).toContain('export function greet(name: string): string {')
    expect(output).toContain("'hello ' + name")
    expect(output).not.toContain(';')

    const [recheck] = await eslint.lintText(output, { filePath: 'src/greet.ts' })

    expect(recheck.errorCount).toBe(0)
  })

  it('将冗余三行提前退出块自动精简为 if (!ready) return 并强制补充下方逻辑分段空行', async () => {
    const eslint = createLinter({}, true)

    const messyGuard = [
      'export const compute = (ready: boolean, skipped: boolean): number => {',
      '  if (!ready) {',
      '    return 0',
      '  }',
      '  if (skipped) {',
      '    return -1',
      '  }',
      '  const a = 1',
      '  const b = 2',
      '  return a + b',
      '}',
      '',
    ].join('\n')

    const [result] = await eslint.lintText(messyGuard, { filePath: 'src/guard.ts' })
    const expected = [
      'export const compute = (ready: boolean, skipped: boolean): number => {',
      '  if (!ready) return 0',
      '  if (skipped) return -1',
      '',
      '  const a = 1',
      '  const b = 2',
      '',
      '  return a + b',
      '}',
      '',
    ].join('\n')

    expect(result.output).toBe(expected)

    const sameLineStmts = 'export const x = 1; export const y = 2\n'
    const [sameLineRes] = await createLinter().lintText(sameLineStmts, { filePath: 'src/inline.ts' })
    const ruleIds = sameLineRes.messages.map(m => m.ruleId)

    expect(ruleIds).toContain('@qwqo/karin/concise-guard')
  })

  it('switch 分组穿透 case 不与 statementPadding / no-fallthrough 冲突', async () => {
    const eslint = createLinter({}, true)

    const switchCode = [
      'export const parseFlag = (arg: string): number => {',
      '  switch (arg) {',
      "    case '--help':",
      "    case '-h': {",
      '      return 1',
      '    }',
      '    default: {',
      '      return 0',
      '    }',
      '  }',
      '}',
      '',
    ].join('\n')

    const [result] = await eslint.lintText(switchCode, { filePath: 'src/switch.ts' })

    expect(result.errorCount).toBe(0)
    expect(result.output).toBeUndefined()
  })

  it('Prettier 无分号模式下的行首防 ASI 分号不触发 concise-guard 误报', async () => {
    const eslint = createLinter({ prettier: true })

    const antiAsiCode = [
      'export const swap = (): [number, number] => {',
      '  let a = 1',
      '  let b = 2',
      '  const box: { value?: number } = {}',
      '  ;(box as { value: number }).value = 1',
      '  ;[a, b] = [b, a]',
      '',
      '  return [a, b]',
      '}',
      '',
    ].join('\n')

    const [result] = await eslint.lintText(antiAsiCode, { filePath: 'src/anti-asi.ts' })
    const guardMsgs = result.messages.filter(m => m.ruleId === '@qwqo/karin/concise-guard')

    expect(guardMsgs).toHaveLength(0)
  })

  it('Vue 3 模板默认不强制 prefer-true-attribute-shorthand 以避免联合类型 Prop 陷阱', async () => {
    const eslint = createLinter({
      typescript: { typeAware: false },
      vue: true,
    })

    const vueWithUnionProp = [
      '<script setup lang="ts">',
      'const enabled = true',
      '</script>',
      '',
      '<template>',
      '  <div>',
      '    <el-option :value="true" />',
      '    <span>{{ enabled }}</span>',
      '  </div>',
      '</template>',
      '',
    ].join('\n')

    const [result] = await eslint.lintText(vueWithUnionProp, { filePath: 'src/Option.vue' })
    const shorthandMsgs = result.messages.filter(
      m => m.ruleId === 'vue/prefer-true-attribute-shorthand',
    )

    expect(shorthandMsgs).toHaveLength(0)
  })
})

/**
 * 智能两段式金字塔重导出排序与同源合并规则
 * @description 将重导出统一整理为 [全部值重导出] -> 空一行 -> [export type 重导出] 两座正金字塔，支持同源自动合并与多行折行置底
 */

import { DEFAULT_INTERNAL_PATTERN } from '../constants'
import {
  classifySourceRank,
  comparePyramidItems,
  compareSpecifierKeys,
  compileInternalPatterns,
  detectLineEnding,
  extractAttributesSuffix,
  measureVisualLength,
  resolveAttachedStart,
  sortSpecifiersInPlace,
} from './shared'

import type { AST, Rule, SourceCode } from 'eslint'
import type { RangedSpecifier, SortableStatementItem, SourceSemanticRank } from './shared'

/**
 * 归一化后的单条具名重导出项
 */
interface NamedExportEntry {
  exportedName: string
  inlineType: boolean
  localName: string
  primaryKey: string
  secondaryKey: string
}

/**
 * 解析后的单条重导出记录
 */
interface ParsedExportRecord {
  attributesSuffix: string
  canMerge: boolean
  exportKind: 'type' | 'value'
  mergeKey: string
  namedEntries: NamedExportEntry[]
  originalCodeText: string
  originalIndex: number
  prefixText: string
  section: 'type' | 'value'
  source: string
  sourceLiteral: string
  sourceRank: SourceSemanticRank
  startOffset: number
  wasMultiline: boolean
}

/**
 * 兼容 TypeScript 扩展字段的 ExportSpecifier 节点结构
 */
interface TsExportSpecifier {
  exported: { name?: string, range?: AST.Range, value?: string }
  exportKind?: 'type' | 'value'
  local: { name?: string, range?: AST.Range, value?: string }
  range?: AST.Range
  type: 'ExportSpecifier'
}

/**
 * 兼容 TypeScript 扩展字段的重导出语句节点结构
 */
interface TsReExportNode {
  exported?: null | { name?: string, value?: string }
  exportKind?: 'type' | 'value'
  loc?: null | { end: { line: number }, start: { line: number } }
  range?: AST.Range
  source: { range?: AST.Range, raw?: string, value: unknown }
  specifiers?: TsExportSpecifier[]
  type: 'ExportAllDeclaration' | 'ExportNamedDeclaration'
}

/**
 * 获取标识符或字符串字面量名称
 * @param ident 标识符节点
 * @returns 名称字符串
 */
const getIdentName = (ident: { name?: string, value?: string }): string =>
  ident.name ?? String(ident.value ?? '')

/**
 * 判断语句是否为带 from 模块源的重导出声明
 * @param stmt Program 顶层语句
 * @returns 是否为重导出语句
 */
const isReExportStatement = (stmt: { source?: unknown, type: string }): boolean => {
  if (stmt.type === 'ExportAllDeclaration') return true

  return stmt.type === 'ExportNamedDeclaration' && Boolean(stmt.source)
}

/**
 * 判断重导出语句是否属于纯类型分段
 * @param node 重导出节点
 * @returns 是否归入 type 分段
 */
const isPureTypeReExport = (node: TsReExportNode): boolean => {
  if (node.exportKind === 'type') return true

  const specs = node.specifiers ?? []

  return specs.length > 0 && specs.every(s => s.exportKind === 'type')
}

/**
 * 提取具名重导出列表与原位排序槽位
 * @param node 重导出节点
 * @param parentIsType 外层是否已声明 export type
 * @returns 具名项与范围槽位
 */
const extractNamedExports = (
  node: TsReExportNode,
  parentIsType: boolean,
): { entries: NamedExportEntry[], ranged: RangedSpecifier[] } => {
  const entries: NamedExportEntry[] = []
  const ranged: RangedSpecifier[] = []

  for (const spec of node.specifiers ?? []) {
    const localName = getIdentName(spec.local)
    const exportedName = getIdentName(spec.exported)
    const inlineType = !parentIsType && spec.exportKind === 'type'

    entries.push({
      exportedName,
      inlineType,
      localName,
      primaryKey: localName,
      secondaryKey: exportedName,
    })

    if (spec.range) {
      ranged.push({ primaryKey: localName, range: spec.range, secondaryKey: exportedName })
    }
  }

  return { entries, ranged }
}

/**
 * 解析单条重导出 AST 节点为结构化记录
 * @param sourceCode SourceCode 实例
 * @param node 重导出节点
 * @param index 原始顺序下标
 * @param minOffset 注释回溯下界
 * @param internalRegexes 内部包正则列表
 * @returns 结构化记录
 */
const parseExportNode = (
  sourceCode: SourceCode,
  node: TsReExportNode,
  index: number,
  minOffset: number,
  internalRegexes: RegExp[],
): ParsedExportRecord => {
  const source = String(node.source.value ?? '')
  const sourceLiteral = node.source.raw ?? `'${source}'`
  const sourceRank = classifySourceRank(source, internalRegexes)
  const pureType = isPureTypeReExport(node)
  const section: 'type' | 'value' = pureType ? 'type' : 'value'

  const { prefixText, startOffset } = resolveAttachedStart(sourceCode, node, minOffset)
  const rawNodeText = sourceCode.getText(node as never)
  const nodeStart = node.range ? node.range[0] : 0
  const sourceEnd = node.source.range ? node.source.range[1] : nodeStart + rawNodeText.length
  const attributesSuffix = extractAttributesSuffix(sourceCode, node, sourceEnd)

  const { entries, ranged } = extractNamedExports(node, node.exportKind === 'type')
  const sortedNodeText = node.type === 'ExportNamedDeclaration'
    ? sortSpecifiersInPlace(rawNodeText, nodeStart, ranged)
    : rawNodeText

  const canMerge = node.type === 'ExportNamedDeclaration' &&
    entries.length > 0 &&
    prefixText.length === 0

  return {
    attributesSuffix,
    canMerge,
    exportKind: section,
    mergeKey: `${section}::${source}::${attributesSuffix}`,
    namedEntries: entries,
    originalCodeText: sortedNodeText,
    originalIndex: index,
    prefixText,
    section,
    source,
    sourceLiteral,
    sourceRank,
    startOffset,
    wasMultiline: sortedNodeText.includes('\n'),
  }
}

/**
 * 格式化单条具名重导出项
 * @param entry 具名重导出项
 * @param isTypeDecl 外层是否为 export type
 * @returns 规范文本
 */
const formatExportEntry = (entry: NamedExportEntry, isTypeDecl: boolean): string => {
  const typePrefix = !isTypeDecl && entry.inlineType ? 'type ' : ''
  const binding = entry.localName === entry.exportedName
    ? entry.exportedName
    : `${entry.localName} as ${entry.exportedName}`

  return `${typePrefix}${binding}`
}

/**
 * 将多条同源具名重导出合并为单条语句文本
 * @param group 同源记录列表
 * @param eol 当前文件换行符
 * @returns 合并后的重导出代码
 */
const serializeMergedExportGroup = (group: ParsedExportRecord[], eol: string): string => {
  const first = group[0]
  const isTypeDecl = first.exportKind === 'type'
  const entryMap = new Map<string, NamedExportEntry>()

  for (const record of group) {
    for (const entry of record.namedEntries) {
      const key = `${entry.localName}:${entry.exportedName}`
      const existing = entryMap.get(key)

      if (!existing || (existing.inlineType && !entry.inlineType)) {
        entryMap.set(key, entry)
      }
    }
  }

  const sortedSpecs = [...entryMap.values()]
    .sort(compareSpecifierKeys)
    .map(entry => formatExportEntry(entry, isTypeDecl))

  const head = isTypeDecl ? 'export type' : 'export'
  const tail = first.attributesSuffix ? ` ${first.attributesSuffix}` : ''
  const fromClause = `from ${first.sourceLiteral}${tail}`
  const singleLine = `${head} { ${sortedSpecs.join(', ')} } ${fromClause}`

  const forceMultiline = group.some(g => g.wasMultiline) || singleLine.length > 100

  if (!forceMultiline) return singleLine

  return `${head} {${eol}  ${sortedSpecs.join(`,${eol}  `)},${eol}} ${fromClause}`
}

/**
 * 判断候选重导出记录能否安全合入同源桶（防止同名导出别名冲突）
 * @param bucket 已有同源桶
 * @param candidate 候选记录
 * @returns 是否兼容
 */
const canJoinExportBucket = (
  bucket: ParsedExportRecord[],
  candidate: ParsedExportRecord,
): boolean => {
  const usedExported = new Map<string, string>()

  for (const rec of bucket) {
    for (const entry of rec.namedEntries) {
      usedExported.set(entry.exportedName, entry.localName)
    }
  }

  for (const entry of candidate.namedEntries) {
    const existingLocal = usedExported.get(entry.exportedName)

    if (existingLocal && existingLocal !== entry.localName) return false
  }

  return true
}

/**
 * 对同一分段内的重导出记录执行同源合并并生成可排序项
 * @param records 分段记录列表
 * @returns 可排序语句项列表
 */
const mergeAndBuildExportItems = (
  records: ParsedExportRecord[],
  eol: string,
): SortableStatementItem[] => {
  const buckets = new Map<string, ParsedExportRecord[]>()
  const standalone: ParsedExportRecord[] = []

  for (const record of records) {
    if (!record.canMerge) {
      standalone.push(record)
      continue
    }

    const existing = buckets.get(record.mergeKey)

    if (!existing) {
      buckets.set(record.mergeKey, [record])
    } else if (canJoinExportBucket(existing, record)) {
      existing.push(record)
    } else {
      standalone.push(record)
    }
  }

  const items: SortableStatementItem[] = []

  for (const record of standalone) {
    const codeText = record.originalCodeText

    items.push({
      codeText,
      fullText: `${record.prefixText}${codeText}`,
      isMultiline: codeText.includes('\n'),
      originalIndex: record.originalIndex,
      sortLength: measureVisualLength(codeText),
      source: record.source,
      sourceRank: record.sourceRank,
    })
  }

  for (const group of buckets.values()) {
    const first = group[0]
    const codeText = group.length === 1
      ? first.originalCodeText
      : serializeMergedExportGroup(group, eol)

    items.push({
      codeText,
      fullText: `${first.prefixText}${codeText}`,
      isMultiline: codeText.includes('\n'),
      originalIndex: first.originalIndex,
      sortLength: measureVisualLength(codeText),
      source: first.source,
      sourceRank: first.sourceRank,
    })
  }

  return items
}

/**
 * 校验并自动修复一段连续的重导出区域
 * @param context ESLint 规则上下文
 * @param nodes 连续的重导出节点列表
 * @param regionMinOffset 注释回溯下界
 * @param internalRegexes 内部包正则列表
 */
const checkContiguousExports = (
  context: Rule.RuleContext,
  nodes: TsReExportNode[],
  regionMinOffset: number,
  internalRegexes: RegExp[],
): void => {
  if (nodes.length === 0) return

  const { sourceCode } = context
  const records: ParsedExportRecord[] = []
  let prevEnd = regionMinOffset

  for (let idx = 0; idx < nodes.length; idx += 1) {
    const node = nodes[idx]

    records.push(parseExportNode(sourceCode, node, idx, prevEnd, internalRegexes))
    prevEnd = node.range ? node.range[1] : prevEnd
  }

  const eol = detectLineEnding(sourceCode.text)
  const values = mergeAndBuildExportItems(records.filter(r => r.section === 'value'), eol)
    .sort(comparePyramidItems)
  const types = mergeAndBuildExportItems(records.filter(r => r.section === 'type'), eol)
    .sort(comparePyramidItems)

  const sections = [values, types]
    .filter(section => section.length > 0)
    .map(section => section.map(item => item.fullText).join(eol))

  const expectedText = sections.join(`${eol}${eol}`)
  const regionStart = records[0].startOffset
  const lastRange = nodes.at(-1)?.range ?? [regionStart, regionStart]
  const regionEnd = lastRange[1]
  const actualText = sourceCode.text.slice(regionStart, regionEnd)

  if (actualText === expectedText) return

  context.report({
    fix: fixer => fixer.replaceTextRange([regionStart, regionEnd], expectedText),
    message: '重导出语句需按 [全部值重导出] -> [纯类型重导出] 两段合并，并以短到长金字塔排列（多行置底）',
    node: nodes[0] as unknown as Rule.Node,
  })
}

/**
 * @qwqo/karin/smart-exports ESLint 规则定义
 */
export const smartExportsRule: Rule.RuleModule = {
  create (context) {
    const rawOptions = (context.options[0] ?? {}) as { internalPattern?: string[] }
    const patterns = rawOptions.internalPattern ?? DEFAULT_INTERNAL_PATTERN
    const internalRegexes = compileInternalPatterns(patterns)

    return {
      Program (program) {
        let currentBatch: TsReExportNode[] = []
        let batchMinOffset = 0

        for (const stmt of program.body) {
          if (isReExportStatement(stmt as { source?: unknown, type: string })) {
            currentBatch.push(stmt as unknown as TsReExportNode)
            continue
          }

          if (currentBatch.length > 0) {
            checkContiguousExports(context, currentBatch, batchMinOffset, internalRegexes)
            currentBatch = []
          }

          batchMinOffset = stmt.range ? stmt.range[1] : batchMinOffset
        }

        if (currentBatch.length > 0) {
          checkContiguousExports(context, currentBatch, batchMinOffset, internalRegexes)
        }
      },
    }
  },
  meta: {
    docs: {
      description: '两段式金字塔智能重导出排序与同源自动合并',
    },
    fixable: 'code',
    schema: [
      {
        additionalProperties: false,
        properties: {
          internalPattern: {
            items: { type: 'string' },
            type: 'array',
          },
        },
        type: 'object',
      },
    ],
    type: 'layout',
  },
}

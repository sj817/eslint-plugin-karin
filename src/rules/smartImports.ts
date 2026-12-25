/**
 * 智能三段式金字塔 Import 排序与同源合并规则
 * @description 支持副作用置顶、[node: + 第三方] / [内部包 + 相对路径] / [type] 三段式短到长金字塔、同源自动合并与多行折行置底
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
 * Import 所属的四大分段类别
 */
type ImportSection = 'external' | 'project' | 'side-effect' | 'type'

/**
 * 归一化后的单条具名导入项
 */
interface NamedImportEntry {
  importedName: string
  inlineType: boolean
  localName: string
  primaryKey: string
  rawText: string
  secondaryKey: string
}

/**
 * 解析后的单条 Import 记录，用于同源合并与分段排序
 */
interface ParsedImportRecord {
  attributesSuffix: string
  canMerge: boolean
  defaultName: null | string
  importKind: 'type' | 'value'
  mergeKey: string
  namedEntries: NamedImportEntry[]
  node: TsImportNode
  originalCodeText: string
  originalIndex: number
  prefixText: string
  section: ImportSection
  source: string
  sourceLiteral: string
  sourceRank: SourceSemanticRank
  startOffset: number
  wasMultiline: boolean
}

/**
 * 兼容 TypeScript 扩展字段的 ImportDeclaration 节点结构
 */
interface TsImportNode {
  importKind?: 'type' | 'value'
  loc?: null | { end: { line: number }, start: { line: number } }
  range?: AST.Range
  source: { range?: AST.Range, raw?: string, value: unknown }
  specifiers: TsImportSpecifier[]
  type: 'ImportDeclaration'
}

/**
 * 兼容 TypeScript 扩展字段的 ImportSpecifier 节点结构
 */
interface TsImportSpecifier {
  imported: { name?: string, range?: AST.Range, type: string, value?: string }
  importKind?: 'type' | 'value'
  local: { name: string, range?: AST.Range }
  range?: AST.Range
  type: 'ImportDefaultSpecifier' | 'ImportNamespaceSpecifier' | 'ImportSpecifier'
}

/**
 * 获取标识符名称（兼容 Identifier 与 StringLiteral 导出名）
 * @param ident 标识符或字面量节点
 * @returns 名称字符串
 */
const getSpecifierName = (ident: { name?: string, value?: string }): string =>
  ident.name ?? String(ident.value ?? '')

/**
 * 判断一条 ImportDeclaration 是否为纯类型导入
 * @param node ImportDeclaration 节点
 * @returns 是否归入纯类型分段
 */
const isPureTypeImport = (node: TsImportNode): boolean => {
  if (node.importKind === 'type') return true

  return node.specifiers.length > 0 && node.specifiers.every(
    spec => spec.type === 'ImportSpecifier' && spec.importKind === 'type',
  )
}

/**
 * 计算 ImportDeclaration 所属的分段
 * @param node ImportDeclaration 节点
 * @param rank 模块来源语义权重
 * @returns 分段名称
 */
const resolveImportSection = (node: TsImportNode, rank: SourceSemanticRank): ImportSection => {
  if (isPureTypeImport(node)) return 'type'
  if (node.specifiers.length === 0) return 'side-effect'

  return rank <= 1 ? 'external' : 'project'
}

/**
 * 提取一条 ImportDeclaration 中的具名导入列表与原位排序范围
 * @param sourceCode SourceCode 实例
 * @param node ImportDeclaration 节点
 * @param parentIsType 外层是否已声明 import type
 * @returns 具名导入项与范围数组
 */
const extractNamedImports = (
  sourceCode: SourceCode,
  node: TsImportNode,
  parentIsType: boolean,
): { entries: NamedImportEntry[], ranged: RangedSpecifier[] } => {
  const entries: NamedImportEntry[] = []
  const ranged: RangedSpecifier[] = []

  for (const spec of node.specifiers) {
    if (spec.type !== 'ImportSpecifier') continue

    const importedName = getSpecifierName(spec.imported)
    const localName = spec.local.name
    const inlineType = !parentIsType && spec.importKind === 'type'
    const rawText = sourceCode.getText(spec as never)

    entries.push({
      importedName,
      inlineType,
      localName,
      primaryKey: importedName,
      rawText,
      secondaryKey: localName,
    })

    if (spec.range) {
      ranged.push({ primaryKey: importedName, range: spec.range, secondaryKey: localName })
    }
  }

  return { entries, ranged }
}

/**
 * 判定一条 Import 记录是否满足同源自动合并前置条件
 * @param node ImportDeclaration 节点
 * @param section 所属分段
 * @param prefixText 前置紧贴注释
 * @returns 是否允许参与同源合并
 */
const canImportNodeMerge = (
  node: TsImportNode,
  section: ImportSection,
  prefixText: string,
): boolean => {
  if (section === 'side-effect' || prefixText.length > 0) return false

  const hasNamespace = node.specifiers.some(s => s.type === 'ImportNamespaceSpecifier')

  if (hasNamespace) return false
  if (section !== 'type') return true

  const hasDefault = node.specifiers.some(s => s.type === 'ImportDefaultSpecifier')

  return !hasDefault && node.specifiers.length > 0
}

/**
 * 计算节点的模块字面量结束偏移
 * @param node ImportDeclaration 节点
 * @param nodeStart 节点起始偏移
 * @param textLength 节点原始文本长度
 * @returns 结束偏移
 */
const getSourceEndOffset = (
  node: TsImportNode,
  nodeStart: number,
  textLength: number,
): number => (node.source.range ? node.source.range[1] : nodeStart + textLength)

/**
 * 将 AST ImportDeclaration 解析为结构化记录
 * @param sourceCode SourceCode 实例
 * @param node ImportDeclaration 节点
 * @param index 原始顺序下标
 * @param minOffset 前置注释回溯下界
 * @param internalRegexes 内部包正则列表
 * @returns 结构化记录
 */
const parseImportNode = (
  sourceCode: SourceCode,
  node: TsImportNode,
  index: number,
  minOffset: number,
  internalRegexes: RegExp[],
): ParsedImportRecord => {
  const source = String(node.source.value)
  const sourceLiteral = node.source.raw ?? `'${source}'`
  const sourceRank = classifySourceRank(source, internalRegexes)
  const section = resolveImportSection(node, sourceRank)
  const importKind: 'type' | 'value' = section === 'type' ? 'type' : 'value'

  const { prefixText, startOffset } = resolveAttachedStart(sourceCode, node, minOffset)
  const rawNodeText = sourceCode.getText(node as never)
  const nodeStart = node.range ? node.range[0] : 0
  const sourceEnd = getSourceEndOffset(node, nodeStart, rawNodeText.length)
  const attributesSuffix = extractAttributesSuffix(sourceCode, node, sourceEnd)

  const defaultSpec = node.specifiers.find(s => s.type === 'ImportDefaultSpecifier')
  const { entries, ranged } = extractNamedImports(sourceCode, node, node.importKind === 'type')
  const sortedNodeText = sortSpecifiersInPlace(rawNodeText, nodeStart, ranged)

  return {
    attributesSuffix,
    canMerge: canImportNodeMerge(node, section, prefixText),
    defaultName: defaultSpec ? defaultSpec.local.name : null,
    importKind,
    mergeKey: `${section}::${importKind}::${source}::${attributesSuffix}`,
    namedEntries: entries,
    node,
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
 * 格式化单个具名导入项文本
 * @param entry 具名导入项
 * @param isTypeDeclaration 外层是否为 import type
 * @returns 规范文本
 */
const formatNamedEntry = (entry: NamedImportEntry, isTypeDeclaration: boolean): string => {
  const typePrefix = !isTypeDeclaration && entry.inlineType ? 'type ' : ''
  const binding = entry.importedName === entry.localName
    ? entry.localName
    : `${entry.importedName} as ${entry.localName}`

  return `${typePrefix}${binding}`
}

/**
 * 去重并自然排序同源导入组内的全部具名导入项（值导入自动覆盖同名内联 type 导入）
 * @param group 同源记录列表
 * @param isTypeDecl 外层是否为 import type
 * @returns 排好序的具名导入字符串数组
 */
const collectMergedNamedSpecifiers = (
  group: ParsedImportRecord[],
  isTypeDecl: boolean,
): string[] => {
  const entryMap = new Map<string, NamedImportEntry>()

  for (const record of group) {
    for (const entry of record.namedEntries) {
      const key = `${entry.importedName}:${entry.localName}`
      const existing = entryMap.get(key)

      if (!existing || (existing.inlineType && !entry.inlineType)) {
        entryMap.set(key, entry)
      }
    }
  }

  return [...entryMap.values()]
    .sort(compareSpecifierKeys)
    .map(entry => formatNamedEntry(entry, isTypeDecl))
}

/**
 * 将两条或多条同源 Import 记录合并并序列化为单条语句文本
 * @param group 待合并的同源记录列表（长度至少为 2）
 * @param eol 当前文件换行符
 * @returns 合并后的代码文本
 */
const serializeMergedImportGroup = (group: ParsedImportRecord[], eol: string): string => {
  const first = group[0]
  const isTypeDecl = first.importKind === 'type'
  const defaultPart = group.find(g => g.defaultName !== null)?.defaultName ?? null
  const sortedNamed = collectMergedNamedSpecifiers(group, isTypeDecl)

  const head = isTypeDecl ? 'import type' : 'import'
  const tail = first.attributesSuffix ? ` ${first.attributesSuffix}` : ''
  const fromClause = `from ${first.sourceLiteral}${tail}`

  const singleNamed = sortedNamed.length > 0 ? `{ ${sortedNamed.join(', ')} }` : ''
  const singleClause = [defaultPart, singleNamed].filter(Boolean).join(', ')
  const singleLine = `${head} ${singleClause} ${fromClause}`

  const forceMultiline = group.some(g => g.wasMultiline) || singleLine.length > 100

  if (!forceMultiline || sortedNamed.length === 0) return singleLine

  const multilineNamed = `{${eol}  ${sortedNamed.join(`,${eol}  `)},${eol}}`
  const multiClause = [defaultPart, multilineNamed].filter(Boolean).join(', ')

  return `${head} ${multiClause} ${fromClause}`
}

/**
 * 判断候选记录能否加入现有同源合并桶（避免两个不同名的默认导入合并冲突）
 * @param bucket 已有同源桶
 * @param candidate 候选记录
 * @returns 是否兼容可合并
 */
const canJoinImportBucket = (
  bucket: ParsedImportRecord[],
  candidate: ParsedImportRecord,
): boolean => {
  if (!candidate.canMerge) return false

  const existingDefault = bucket.find(item => item.defaultName !== null)?.defaultName ?? null

  if (existingDefault && candidate.defaultName && existingDefault !== candidate.defaultName) {
    return false
  }

  return true
}

/**
 * 对同一分段内的记录执行同源合并，并转换为可排序项
 * @param records 分段内的记录列表
 * @param eol 当前文件换行符
 * @returns 合并后的可排序语句项列表
 */
const mergeAndBuildItems = (records: ParsedImportRecord[], eol: string): SortableStatementItem[] => {
  const buckets = new Map<string, ParsedImportRecord[]>()
  const standalone: ParsedImportRecord[] = []

  for (const record of records) {
    if (!record.canMerge) {
      standalone.push(record)
      continue
    }

    const existing = buckets.get(record.mergeKey)

    if (!existing) {
      buckets.set(record.mergeKey, [record])
    } else if (canJoinImportBucket(existing, record)) {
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
      : serializeMergedImportGroup(group, eol)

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
 * 对一段连续的 ImportDeclaration 区域计算期望的完整文本并报告修复
 * @param context ESLint 规则上下文
 * @param nodes 连续的 ImportDeclaration 节点列表
 * @param regionMinOffset 该区域的注释回溯下界
 * @param internalRegexes 内部包正则列表
 */
const checkContiguousImports = (
  context: Rule.RuleContext,
  nodes: TsImportNode[],
  regionMinOffset: number,
  internalRegexes: RegExp[],
): void => {
  if (nodes.length === 0) return

  const { sourceCode } = context
  const records: ParsedImportRecord[] = []
  let prevEnd = regionMinOffset

  for (let idx = 0; idx < nodes.length; idx += 1) {
    const node = nodes[idx]

    records.push(parseImportNode(sourceCode, node, idx, prevEnd, internalRegexes))
    prevEnd = node.range ? node.range[1] : prevEnd
  }

  const eol = detectLineEnding(sourceCode.text)
  const sideEffects = mergeAndBuildItems(records.filter(r => r.section === 'side-effect'), eol)
    .sort((a, b) => a.originalIndex - b.originalIndex)
  const externals = mergeAndBuildItems(records.filter(r => r.section === 'external'), eol)
    .sort(comparePyramidItems)
  const projects = mergeAndBuildItems(records.filter(r => r.section === 'project'), eol)
    .sort(comparePyramidItems)
  const types = mergeAndBuildItems(records.filter(r => r.section === 'type'), eol)
    .sort(comparePyramidItems)

  const sections = [sideEffects, externals, projects, types]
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
    message: '导入语句需按 [副作用] -> [外部依赖] -> [项目代码] -> [纯类型] 分段合并，并以短到长金字塔排列（多行置底）',
    node: nodes[0] as unknown as Rule.Node,
  })
}

/**
 * @qwqo/karin/smart-imports ESLint 规则定义
 */
export const smartImportsRule: Rule.RuleModule = {
  create (context) {
    const rawOptions = (context.options[0] ?? {}) as { internalPattern?: string[] }
    const patterns = rawOptions.internalPattern ?? DEFAULT_INTERNAL_PATTERN
    const internalRegexes = compileInternalPatterns(patterns)

    return {
      Program (program) {
        let currentBatch: TsImportNode[] = []
        let batchMinOffset = 0

        for (const stmt of program.body) {
          if (stmt.type === 'ImportDeclaration') {
            currentBatch.push(stmt as unknown as TsImportNode)
            continue
          }

          if (currentBatch.length > 0) {
            checkContiguousImports(context, currentBatch, batchMinOffset, internalRegexes)
            currentBatch = []
          }

          batchMinOffset = stmt.range ? stmt.range[1] : batchMinOffset
        }

        if (currentBatch.length > 0) {
          checkContiguousImports(context, currentBatch, batchMinOffset, internalRegexes)
        }
      },
    }
  },
  meta: {
    docs: {
      description: '三段式金字塔智能导入排序与同源自动合并',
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

/**
 * 智能导入与重导出规则公共工具
 * @description 提供模块来源语义分级、自然字母序比较、金字塔排序比较器、行内标识符重排与前置注释边界提取
 */

import { builtinModules } from 'node:module'

import type { AST, SourceCode } from 'eslint'

/**
 * Node.js 内置模块集合（同时兼容带与不带 node: 前缀的写法）
 */
const BUILTIN_SET = new Set<string>([
  ...builtinModules,
  ...builtinModules.map(name => `node:${name}`),
])

/**
 * 不区分大小写的自然排序比较器
 */
const NATURAL_COLLATOR = new Intl.Collator('en-US', {
  numeric: true,
  sensitivity: 'base',
})

/**
 * 带精确范围的 AST 标识符最小结构
 */
export interface RangedSpecifier {
  /** 主排序键（左侧标识符） */
  primaryKey: string
  /** 源码字符起止偏移 */
  range: [number, number]
  /** 次排序键（右侧别名） */
  secondaryKey: string
}

/**
 * 参与金字塔排序的归一化语句项
 */
export interface SortableStatementItem {
  /** 不含前置注释的语句本体源码，用于计算真实视觉宽度与字母兜底 */
  codeText: string
  /** 含紧邻前置注释的完整输出文本 */
  fullText: string
  /** 语句本体是否跨越多行（多行语句固定置底压阵） */
  isMultiline: boolean
  /** 语句在原文件中的起始序号 */
  originalIndex: number
  /** 语句本体字符宽度 */
  sortLength: number
  /** 模块路径字符串 */
  source: string
  /** 模块来源语义优先级权重 */
  sourceRank: SourceSemanticRank
}

/**
 * 模块来源语义权重（0: Node 内置, 1: 第三方依赖, 2: 内部包或别名, 3: 相对路径）
 */
export type SourceSemanticRank = 0 | 1 | 2 | 3

/**
 * 自然字母与数字序比较函数，大小写等价时按码点稳定兜底
 * @param left 左侧字符串
 * @param right 右侧字符串
 * @returns 比较结果负数、零或正数
 */
export const compareNatural = (left: string, right: string): number => {
  const base = NATURAL_COLLATOR.compare(left, right)

  if (base !== 0) return base
  if (left < right) return -1

  return left > right ? 1 : 0
}

/**
 * 编译用户配置的 internalPattern 正则数组
 * @param patterns 正则字符串列表
 * @returns 正则实例列表
 */
export const compileInternalPatterns = (patterns: string[]): RegExp[] =>
  patterns.map(pattern => new RegExp(pattern))

/**
 * 判定模块路径所属的语义优先级权重
 * @param source 模块路径
 * @param internalRegexes 内部包正则列表
 * @returns 语义权重（0 内置 -> 1 第三方 -> 2 内部包 -> 3 相对路径）
 */
export const classifySourceRank = (
  source: string,
  internalRegexes: RegExp[],
): SourceSemanticRank => {
  if (source.startsWith('node:') || BUILTIN_SET.has(source)) return 0
  if (source.startsWith('.')) return 3
  if (internalRegexes.some(regex => regex.test(source))) return 2

  return 1
}

/**
 * 智能金字塔排序比较器：单行居上、多行置底 -> 行长升序 -> 语义权重 -> 模块路径 -> 全文兜底
 * @param left 左侧语句项
 * @param right 右侧语句项
 * @returns 比较结果
 */
export const comparePyramidItems = (
  left: SortableStatementItem,
  right: SortableStatementItem,
): number => {
  if (left.isMultiline !== right.isMultiline) return left.isMultiline ? 1 : -1

  if (left.sortLength !== right.sortLength) {
    return left.sortLength - right.sortLength
  }

  if (left.sourceRank !== right.sourceRank) {
    return left.sourceRank - right.sourceRank
  }

  const sourceDiff = compareNatural(left.source, right.source)

  if (sourceDiff !== 0) return sourceDiff

  return compareNatural(left.codeText, right.codeText)
}

/**
 * 双键自然排序比较器（先比主名称，主名称相同时再比别名，避免控制字符拼接干扰 Collator）
 * @param left 左侧双键对象
 * @param right 右侧双键对象
 * @returns 比较结果
 */
export const compareSpecifierKeys = (
  left: { primaryKey: string, secondaryKey: string },
  right: { primaryKey: string, secondaryKey: string },
): number => {
  const primary = compareNatural(left.primaryKey, right.primaryKey)

  if (primary !== 0) return primary

  return compareNatural(left.secondaryKey, right.secondaryKey)
}

/**
 * 在保留多行折行、缩进与尾逗号的前提下，对节点内部的大括号具名标识符做原位自然排序
 * @param nodeText 节点原始文本
 * @param nodeStart 节点在全文中的起始字符偏移
 * @param specifiers 带排序键与范围的标识符列表
 * @returns 标识符有序后的节点文本
 */
export const sortSpecifiersInPlace = (
  nodeText: string,
  nodeStart: number,
  specifiers: RangedSpecifier[],
): string => {
  if (specifiers.length <= 1) return nodeText

  const sorted = [...specifiers].sort(compareSpecifierKeys)
  const alreadySorted = specifiers.every((item, idx) => item === sorted[idx])

  if (alreadySorted) return nodeText

  let result = nodeText

  for (let idx = specifiers.length - 1; idx >= 0; idx -= 1) {
    const targetSlot = specifiers[idx]
    const replacementItem = sorted[idx]
    const slotStart = targetSlot.range[0] - nodeStart
    const slotEnd = targetSlot.range[1] - nodeStart
    const replacementText = nodeText.slice(
      replacementItem.range[0] - nodeStart,
      replacementItem.range[1] - nodeStart,
    )

    result = `${result.slice(0, slotStart)}${replacementText}${result.slice(slotEnd)}`
  }

  return result
}

/**
 * 判断注释是否紧贴在目标节点上方（无空行间隔）且非文件头部独立 JSDoc
 * @param comment 候选注释节点
 * @param nextLine 下一节点起始行号
 * @param isFileTopComment 是否处于文件最顶部
 * @returns 是否应当随节点一起移动
 */
const isAttachedDirectiveComment = (
  comment: { loc?: null | { end: { line: number }, start: { line: number } }, type: string, value: string },
  nextLine: number,
  isFileTopComment: boolean,
): boolean => {
  if (!comment.loc) return false

  if (isFileTopComment && comment.type === 'Block' && comment.value.startsWith('*')) {
    return false
  }

  return nextLine - comment.loc.end.line <= 1
}

/**
 * 从候选前置注释列表中向上回溯连续紧贴的指令注释起始偏移
 * @param comments 已过滤下界的前置注释列表
 * @param nodeStart 目标节点起始偏移
 * @param nodeLine 目标节点起始行号
 * @param isFirstRegion 是否为文件首个区域
 * @returns 合并紧贴注释后的起始字符偏移
 */
const scanAttachedCommentOffset = (
  comments: Array<{ loc?: null | { end: { line: number }, start: { line: number } }, range?: AST.Range, type: string, value: string }>,
  nodeStart: number,
  nodeLine: number,
  isFirstRegion: boolean,
): number => {
  let startOffset = nodeStart
  let targetLine = nodeLine

  for (let idx = comments.length - 1; idx >= 0; idx -= 1) {
    const comment = comments[idx]
    const commentStartLine = comment.loc?.start.line ?? 1
    const isTopComment = isFirstRegion && idx === 0 && commentStartLine === 1

    if (!isAttachedDirectiveComment(comment, targetLine, isTopComment)) break

    startOffset = comment.range ? comment.range[0] : startOffset
    targetLine = commentStartLine
  }

  return startOffset
}

/**
 * 计算语句连同其紧邻前置指令注释的起始偏移（绝不吞入文件头 JSDoc 或隔行注释）
 * @param sourceCode ESLint SourceCode 对象
 * @param node AST 语句节点
 * @param minOffset 允许回溯的最小偏移下界
 * @returns 实际起始偏移与前置注释文本前缀
 */
export const resolveAttachedStart = (
  sourceCode: SourceCode,
  node: { loc?: null | { start: { line: number } }, range?: AST.Range },
  minOffset: number,
): { prefixText: string, startOffset: number } => {
  const nodeStart = node.range ? node.range[0] : 0
  const nodeLine = node.loc?.start.line ?? 1
  const comments = sourceCode.getCommentsBefore(node as never)
    .filter(c => (c.range ? c.range[0] >= minOffset : false))

  if (comments.length === 0) return { prefixText: '', startOffset: nodeStart }

  const startOffset = scanAttachedCommentOffset(comments, nodeStart, nodeLine, minOffset === 0)
  const prefixText = startOffset < nodeStart ? sourceCode.text.slice(startOffset, nodeStart) : ''

  return { prefixText, startOffset }
}

/**
 * 检测源码当前使用的换行符（自适应 Windows CRLF 与 Unix LF）
 * @param text 完整源码文本
 * @returns 换行符字符串
 */
export const detectLineEnding = (text: string): '\n' | '\r\n' =>
  text.includes('\r\n') ? '\r\n' : '\n'

/**
 * 计算剥离回车符后的跨平台一致视觉字符长度
 * @param codeText 语句源码文本
 * @returns 归一化字符宽度
 */
export const measureVisualLength = (codeText: string): number =>
  codeText.replaceAll('\r\n', '\n').length

/**
 * 提取 Import 或 Export 语句上的 import attributes 文本（如 with { type: 'json' }）
 * @param sourceCode ESLint SourceCode 对象
 * @param node 语句 AST 节点
 * @param sourceEnd 模块字符串字面量的结束偏移
 * @returns 规范化后的附加属性后缀文本
 */
export const extractAttributesSuffix = (
  sourceCode: SourceCode,
  node: { range?: AST.Range },
  sourceEnd: number,
): string => {
  const nodeEnd = node.range ? node.range[1] : sourceEnd

  if (nodeEnd <= sourceEnd) return ''

  const tail = sourceCode.text.slice(sourceEnd, nodeEnd).trim().replace(/;$/, '').trim()

  return tail
}

/**
 * 清爽单行守卫与禁止同行并列多语句规则
 * @description 将无 else 的简单提前退出块自动收拢为单行 if (!ready) return，同时禁止在同一行书写多条并列语句
 */

import type { Rule } from 'eslint'

/**
 * IfStatement 节点最小结构
 */
interface GuardIfNode {
  alternate?: null | object
  consequent: {
    body?: GuardInnerStatement[]
    type: string
  }
  loc?: null | { end: { line: number }, start: { column: number, line: number } }
  parent?: { type?: string }
  test: object
  type: 'IfStatement'
}

/**
 * 简单跳出语句节点最小结构
 */
interface GuardInnerStatement {
  type: string
}

/**
 * 语句块容器节点最小结构
 */
interface StatementListEntry {
  loc?: null | { end: { line: number }, start: { line: number } }
  type: string
}

/**
 * 允许自动收拢为单行守卫的跳出语句类型集合
 */
const EARLY_EXIT_TYPES = new Set<string>([
  'BreakStatement',
  'ContinueStatement',
  'ReturnStatement',
])

/**
 * 获取语句剥离末尾分号后的实际结束行号（避免跨行防 ASI 分号误判同行）
 * @param sourceCode ESLint 源码分析器
 * @param stmt 语句节点
 * @returns 实际结束行号
 */
const getStatementEndLine = (
  sourceCode: Rule.RuleContext['sourceCode'],
  stmt: StatementListEntry,
): number => {
  const lastToken = sourceCode.getLastToken(stmt as unknown as Rule.Node)
  const isSemicolon = lastToken?.type === 'Punctuator' && lastToken.value === ';'
  const effectiveToken = isSemicolon
    ? (sourceCode.getTokenBefore(lastToken) ?? lastToken)
    : lastToken

  return effectiveToken?.loc.end.line ?? stmt.loc?.end.line ?? -1
}

/**
 * 校验语句列表内是否存在写在同一行的并列语句
 * @param context ESLint 规则上下文
 * @param statements 语句数组
 */
const checkSiblingStatements = (
  context: Rule.RuleContext,
  statements: StatementListEntry[],
): void => {
  const { sourceCode } = context
  const realStmts = statements.filter(stmt => stmt.type !== 'EmptyStatement')

  for (let idx = 1; idx < realStmts.length; idx += 1) {
    const prev = realStmts[idx - 1]
    const curr = realStmts[idx]

    if (getStatementEndLine(sourceCode, prev) === (curr.loc?.start.line ?? -2)) {
      context.report({
        message: '禁止在同一行书写多条并列语句，请拆分为独立行',
        node: curr as unknown as Rule.Node,
      })
    }
  }
}

/**
 * 提取符合单行守卫前置结构的唯一内部跳出语句，不满足时返回 null
 * @param node IfStatement 节点
 * @returns 唯一内部跳出语句节点或 null
 */
const extractCollapsibleJumpStmt = (node: GuardIfNode): GuardInnerStatement | null => {
  if (node.alternate || node.parent?.type === 'IfStatement') return null
  if (node.consequent.type !== 'BlockStatement') return null

  const body = node.consequent.body ?? []

  if (body.length !== 1 || !EARLY_EXIT_TYPES.has(body[0].type)) return null

  return body[0]
}

/**
 * 判断 IfStatement 是否为可安全收拢的冗余多行大括号提前退出块
 * @param context ESLint 规则上下文
 * @param node IfStatement 节点
 * @param maxLength 收拢后的单行最大字符宽度（含缩进）
 */
const checkConciseIfGuard = (
  context: Rule.RuleContext,
  node: GuardIfNode,
  maxLength: number,
): void => {
  const jumpStmt = extractCollapsibleJumpStmt(node)

  if (!jumpStmt) return

  const { sourceCode } = context

  if (sourceCode.getCommentsInside(node.consequent as never).length > 0) return

  const testText = sourceCode.getText(node.test as never).trim()
  const innerText = sourceCode.getText(jumpStmt as never).trim().replace(/;$/, '').trim()

  if (testText.includes('\n') || innerText.includes('\n')) return

  const indentColumn = node.loc?.start.column ?? 0
  const conciseText = `if (${testText}) ${innerText}`

  if (indentColumn + conciseText.length > maxLength) return

  context.report({
    fix: fixer => fixer.replaceText(node as unknown as Rule.Node, conciseText),
    message: '简单的提前退出守卫无需包裹大括号，请精简为单行 if (...) return / continue / break',
    node: node as unknown as Rule.Node,
  })
}

/**
 * @qwqo/karin/concise-guard ESLint 规则定义
 */
export const conciseGuardRule: Rule.RuleModule = {
  create (context) {
    const rawOpts = (context.options[0] ?? {}) as {
      collapseGuards?: boolean
      maxLength?: number
    }
    const collapseGuards = rawOpts.collapseGuards !== false
    const maxLength = rawOpts.maxLength ?? 80

    return {
      BlockStatement (node) {
        checkSiblingStatements(context, node.body as unknown as StatementListEntry[])
      },
      IfStatement (node) {
        if (collapseGuards) {
          checkConciseIfGuard(context, node as unknown as GuardIfNode, maxLength)
        }
      },
      Program (node) {
        checkSiblingStatements(context, node.body as unknown as StatementListEntry[])
      },
      StaticBlock (node) {
        checkSiblingStatements(context, node.body as unknown as StatementListEntry[])
      },
      SwitchCase (node) {
        checkSiblingStatements(context, node.consequent as unknown as StatementListEntry[])
      },
    }
  },
  meta: {
    docs: {
      description: '将简单的提前退出守卫块精简为单行语句，并禁止同行多条并列语句',
    },
    fixable: 'code',
    schema: [
      {
        additionalProperties: false,
        properties: {
          collapseGuards: { type: 'boolean' },
          maxLength: { minimum: 40, type: 'number' },
        },
        type: 'object',
      },
    ],
    type: 'layout',
  },
}

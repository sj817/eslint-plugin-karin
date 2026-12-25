/**
 * 团队成员领域类型定义
 * @description 演示自然字母序接口属性与联合类型排序规范
 */

export interface MemberFilterState {
  readonly keyword: string
  readonly onlyActive: boolean
  readonly role: 'all' | MemberRole
}

export type MemberRole = 'admin' | 'developer' | 'reviewer' | 'viewer'

export type MemberStatus = 'active' | 'invited' | 'offline'

export interface TeamMember {
  readonly avatarUrl: string
  readonly department: string
  readonly email: string
  readonly id: string
  readonly joinedAt: number
  readonly name: string
  readonly profileUrl?: string
  readonly role: MemberRole
  readonly status: 'active' | 'invited' | 'offline'
}

/**
 * React 成员目录数据契约单元测试
 * @description 演示测试文件专项治理规则下的清晰测试用例写法
 */

import { describe, expect, it } from 'vitest'

import type { TeamMember } from '../src/types/member'

describe('TeamMember 类型契约', () => {
  it('构造完整的成员记录对象', () => {
    const member: TeamMember = {
      avatarUrl: 'https://example.com/avatar.png',
      department: '工程效率',
      email: 'linxia@example.com',
      id: 'm-1',
      joinedAt: 1735000000000,
      name: '林夏',
      role: 'developer',
      status: 'active',
    }

    expect(member.status).toBe('active')
  })
})

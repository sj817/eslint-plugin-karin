/**
 * 团队成员目录完整业务面板组件
 * @description 演示智能三段式导入、Hooks 顶层调用、列表稳定 key、安全链接协议与清爽早退分支
 */

import { MemberStatusPill } from './MemberStatusPill'
import { useMemberDirectory } from '../hooks/useMemberDirectory'

import type { ReactElement } from 'react'
import type { MemberRole } from '../types/member'

export interface MemberDirectoryPanelProps {
  readonly apiEndpoint: string
  readonly title?: string
}

const ROLE_OPTIONS: Array<{ label: string, value: 'all' | MemberRole }> = [
  { label: '全部角色', value: 'all' },
  { label: '管理员', value: 'admin' },
  { label: '研发工程师', value: 'developer' },
  { label: '代码审查员', value: 'reviewer' },
  { label: '只读访客', value: 'viewer' },
]

export const MemberDirectoryPanel = ({
  apiEndpoint,
  title = '团队成员管理',
}: MemberDirectoryPanelProps): ReactElement => {
  const {
    errorMessage,
    filter,
    filteredMembers,
    loading,
    reload,
    setKeyword,
    setRole,
    toggleOnlyActive,
  } = useMemberDirectory(apiEndpoint)

  if (errorMessage) {
    return (
      <section className='member-panel member-panel--error' role='alert'>
        <p>{errorMessage}</p>
        <button onClick={reload} type='button'>
          重试加载
        </button>
      </section>
    )
  }

  return (
    <section className='member-panel'>
      <header className='member-panel__header'>
        <h2>{title}</h2>
        <div className='member-panel__controls'>
          <input
            aria-label='搜索成员'
            onChange={event => setKeyword(event.target.value)}
            placeholder='按姓名、邮箱或部门搜索'
            type='search'
            value={filter.keyword}
          />
          <select
            aria-label='按角色筛选'
            onChange={event => setRole(event.target.value as 'all' | MemberRole)}
            value={filter.role}
          >
            {ROLE_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <label className='member-panel__checkbox'>
            <input
              checked={filter.onlyActive}
              onChange={toggleOnlyActive}
              type='checkbox'
            />
            <span>仅看在线</span>
          </label>
        </div>
      </header>

      {loading
        ? <p className='member-panel__loading'>正在同步成员名录...</p>
        : (
            <ul className='member-panel__list'>
              {filteredMembers.map(member => (
                <li className='member-panel__row' key={member.id}>
                  <img alt={member.name} height={36} src={member.avatarUrl} width={36} />
                  <div className='member-panel__meta'>
                    <strong>{member.name}</strong>
                    <span>{member.department} · {member.email}</span>
                  </div>
                  <MemberStatusPill status={member.status} />
                  {member.profileUrl && member.profileUrl.startsWith('https://') && (
                    <a href={member.profileUrl} rel='noreferrer' target='_blank'>
                      主页
                    </a>
                  )}
                </li>
              ))}
            </ul>
          )}
    </section>
  )
}

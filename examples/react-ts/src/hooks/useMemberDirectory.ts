/**
 * 成员名录异步拉取与派生过滤 Hook
 * @description 演示 AbortController 竞态取消、void 异步触发、useMemo 纯派生过滤与 useCallback 稳定引用
 */

import { useCallback, useEffect, useMemo, useState } from 'react'

import { useDebouncedQuery } from './useDebouncedQuery'

import type { MemberFilterState, MemberRole, TeamMember } from '../types/member'

export interface UseMemberDirectoryResult {
  readonly errorMessage: null | string
  readonly filter: MemberFilterState
  readonly filteredMembers: TeamMember[]
  readonly loading: boolean
  readonly reload: () => void
  readonly setKeyword: (keyword: string) => void
  readonly setRole: (role: 'all' | MemberRole) => void
  readonly toggleOnlyActive: () => void
}

const matchesMember = (
  member: TeamMember,
  keyword: string,
  role: 'all' | MemberRole,
  onlyActive: boolean,
): boolean => {
  if (onlyActive && member.status !== 'active') return false
  if (role !== 'all' && member.role !== role) return false
  if (!keyword) return true

  const lower = keyword.toLowerCase()

  return (
    member.name.toLowerCase().includes(lower) ||
    member.email.toLowerCase().includes(lower) ||
    member.department.toLowerCase().includes(lower)
  )
}

export const useMemberDirectory = (endpoint: string): UseMemberDirectoryResult => {
  const [members, setMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<null | string>(null)
  const [refreshTick, setRefreshTick] = useState(0)
  const [filter, setFilter] = useState<MemberFilterState>({
    keyword: '',
    onlyActive: false,
    role: 'all',
  })

  const debouncedKeyword = useDebouncedQuery(filter.keyword, 200)

  useEffect(() => {
    if (!endpoint) return

    const controller = new AbortController()

    const fetchDirectory = async (): Promise<void> => {
      setLoading(true)
      setErrorMessage(null)

      try {
        const response = await fetch(endpoint, { signal: controller.signal })

        if (!response.ok) {
          throw new Error(`加载成员列表失败: ${response.status}`)
        }

        const payload = (await response.json()) as TeamMember[]

        setMembers(payload)
      } catch (error) {
        if (controller.signal.aborted) return

        const message = error instanceof Error ? error.message : '未知网络异常'

        setErrorMessage(message)
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    void fetchDirectory()

    return () => {
      controller.abort()
    }
  }, [endpoint, refreshTick])

  const filteredMembers = useMemo(
    () => members.filter(m => matchesMember(m, debouncedKeyword, filter.role, filter.onlyActive)),
    [debouncedKeyword, filter.onlyActive, filter.role, members],
  )

  const setKeyword = useCallback((keyword: string): void => {
    setFilter(prev => ({ ...prev, keyword }))
  }, [])

  const setRole = useCallback((role: 'all' | MemberRole): void => {
    setFilter(prev => ({ ...prev, role }))
  }, [])

  const toggleOnlyActive = useCallback((): void => {
    setFilter(prev => ({ ...prev, onlyActive: !prev.onlyActive }))
  }, [])

  const reload = useCallback((): void => {
    setRefreshTick(prev => prev + 1)
  }, [])

  return {
    errorMessage,
    filter,
    filteredMembers,
    loading,
    reload,
    setKeyword,
    setRole,
    toggleOnlyActive,
  }
}

/**
 * 成员在线状态徽章纯展示组件
 * @description 演示无副作用纯组件、规范 JSX 属性排序与多态文本映射
 */

import type { ReactElement } from 'react'
import type { TeamMember } from '../types/member'

export interface MemberStatusPillProps {
  readonly status: TeamMember['status']
}

const STATUS_LABELS: Record<TeamMember['status'], string> = {
  active: '在线',
  invited: '待接受',
  offline: '离线',
}

export const MemberStatusPill = ({ status }: MemberStatusPillProps): ReactElement => (
  <span className={`status-pill status-pill--${status}`} data-status={status}>
    {STATUS_LABELS[status]}
  </span>
)

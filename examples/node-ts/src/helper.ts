/**
 * 输入清洗与参数校验纯函数集
 * @description 演示连续单行早退守卫、逻辑分段空行、Number.isNaN 与 structuredClone 现代 API
 */

export const normalizeInput = (raw: null | string | undefined): string => {
  if (!raw) return ''

  const trimmed = raw.trim()

  if (!trimmed) return ''

  return trimmed.replaceAll('\\', '/').slice(0, 256)
}

export const clampTimeout = (value: number, fallback = 30 * 1000): number => {
  if (Number.isNaN(value)) return fallback
  if (value <= 0) return fallback

  const maxTimeout = 5 * 60 * 1000

  if (value > maxTimeout) return maxTimeout

  return Math.floor(value)
}

export const clonePayload = <T>(payload: T): T => structuredClone(payload)

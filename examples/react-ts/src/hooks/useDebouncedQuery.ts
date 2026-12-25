/**
 * 防抖输入查询自定义 Hook
 * @description 演示清爽单行守卫 if (delayMs <= 0) return、逻辑分段空行与定时器副作用清理
 */

import { useEffect, useState } from 'react'

export const useDebouncedQuery = (rawValue: string, delayMs = 250): string => {
  const [debounced, setDebounced] = useState(rawValue)

  useEffect(() => {
    if (delayMs <= 0) {
      setDebounced(rawValue)

      return
    }

    const timer = window.setTimeout(() => {
      setDebounced(rawValue.trim())
    }, delayMs)

    return () => {
      window.clearTimeout(timer)
    }
  }, [delayMs, rawValue])

  return debounced
}

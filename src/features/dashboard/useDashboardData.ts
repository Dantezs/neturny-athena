import { useCallback, useRef, useState } from 'react'
import { createDemoDashboard } from '../../content/demo/dashboard'
import type { LogbookEntry, LogbookKind } from '../../domain/dashboard'
import { useLocalNow } from '../../lib/hooks/useLocalNow'

export function useDashboardData() {
  const now = useLocalNow()
  const [data] = useState(() => createDemoDashboard())
  const [logbook, setLogbook] = useState<LogbookEntry[]>(() => data.logbook)
  const entryCounter = useRef(0)

  const addLogEntry = useCallback((kind: LogbookKind, text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return null

    entryCounter.current += 1
    const entry: LogbookEntry = {
      id: `log-session-${Date.now()}-${entryCounter.current}`,
      kind,
      text: trimmed,
      createdAt: Date.now(),
    }

    setLogbook((entries) => [entry, ...entries])
    return entry.id
  }, [])

  return {
    data: { ...data, logbook },
    now: now.getTime(),
    addLogEntry,
  }
}

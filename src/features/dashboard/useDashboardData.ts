import { useState } from 'react'
import { createDemoDashboard } from '../../content/demo/dashboard'
import { useLocalNow } from '../../lib/hooks/useLocalNow'

export function useDashboardData() {
  const now = useLocalNow()
  const [data] = useState(() => createDemoDashboard())

  return { data, now: now.getTime() }
}

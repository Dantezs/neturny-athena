import { useEffect, useState } from 'react'

/**
 * Relógio local alinhado ao início de cada minuto.
 * Recalcula `new Date()` a cada tique para acompanhar mudanças de fuso e virada do dia.
 */
export function useLocalNow() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    let timeoutId = 0

    const schedule = () => {
      const delay = 60_000 - (Date.now() % 60_000) + 25
      timeoutId = window.setTimeout(() => {
        setNow(new Date())
        schedule()
      }, delay)
    }

    const resync = () => {
      if (document.visibilityState !== 'visible') return
      window.clearTimeout(timeoutId)
      setNow(new Date())
      schedule()
    }

    schedule()
    document.addEventListener('visibilitychange', resync)
    window.addEventListener('focus', resync)

    return () => {
      window.clearTimeout(timeoutId)
      document.removeEventListener('visibilitychange', resync)
      window.removeEventListener('focus', resync)
    }
  }, [])

  return now
}

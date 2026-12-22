import { useEffect, useState } from 'react'
import type { RefObject } from 'react'

/**
 * Indica se o elemento está visível na viewport, para pausar renderização 3D fora de tela.
 */
export function useInView(ref: RefObject<Element | null>, rootMargin = '80px') {
  const [inView, setInView] = useState(true)

  useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [ref, rootMargin])

  return inView
}

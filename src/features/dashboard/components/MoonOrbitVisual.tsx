import { Suspense, lazy, useState } from 'react'
import { usePrefersReducedMotion } from '../../../lib/hooks/usePrefersReducedMotion'
import { supportsWebGL } from '../../../lib/webgl'
import { CanvasBoundary } from '../../../components/three/CanvasBoundary'
import { MoonOrbitGraphic } from './MoonOrbitGraphic'
import { MoonOrbitOverlay } from './MoonOrbitOverlay'

const MoonOrbitCanvas = lazy(() => import('./MoonOrbitCanvas'))

export function MoonOrbitVisual() {
  const reducedMotion = usePrefersReducedMotion()
  const [webgl] = useState(() => supportsWebGL())

  const fallback = <MoonOrbitGraphic />

  if (reducedMotion || !webgl) {
    return fallback
  }

  return (
    <>
      <CanvasBoundary fallback={fallback}>
        <Suspense fallback={fallback}>
          <MoonOrbitCanvas />
        </Suspense>
      </CanvasBoundary>
      <MoonOrbitOverlay />
    </>
  )
}

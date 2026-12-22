import { Suspense, lazy, useState } from 'react'
import { usePrefersReducedMotion } from '../../../lib/hooks/usePrefersReducedMotion'
import { supportsWebGL } from '../../../lib/webgl'
import { CanvasBoundary } from '../../../components/three/CanvasBoundary'
import { TesseractGraphic } from './TesseractGraphic'

const TesseractCanvas = lazy(() => import('./TesseractCanvas'))

export function TesseractVisual() {
  const reducedMotion = usePrefersReducedMotion()
  const [webgl] = useState(() => supportsWebGL())

  const fallback = <TesseractGraphic className="h-full w-full" />

  if (reducedMotion || !webgl) {
    return fallback
  }

  return (
    <CanvasBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <TesseractCanvas />
      </Suspense>
    </CanvasBoundary>
  )
}

import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useInView } from '../../../lib/hooks/useInView'

const VERTICES_4D: Array<[number, number, number, number]> = []
for (let i = 0; i < 16; i += 1) {
  VERTICES_4D.push([
    i & 1 ? 1 : -1,
    i & 2 ? 1 : -1,
    i & 4 ? 1 : -1,
    i & 8 ? 1 : -1,
  ])
}

const EDGES: Array<[number, number]> = []
for (let i = 0; i < 16; i += 1) {
  for (let bit = 0; bit < 4; bit += 1) {
    const j = i ^ (1 << bit)
    if (i < j) EDGES.push([i, j])
  }
}

const EDGE_COUNT = EDGES.length
const PROJECTION_SCALE = 38

function TesseractScene({ active }: { active: boolean }) {
  const geometry = useMemo(() => {
    const result = new THREE.BufferGeometry()
    const positions = new Float32Array(EDGE_COUNT * 2 * 3)
    result.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return result
  }, [])

  const elapsed = useRef(0)
  const projected = useMemo(
    () => Array.from({ length: 16 }, () => new THREE.Vector3()),
    [],
  )

  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    elapsed.current += dt

    const angleXW = elapsed.current * 0.32
    const angleYW = elapsed.current * 0.21
    const cosXW = Math.cos(angleXW)
    const sinXW = Math.sin(angleXW)
    const cosYW = Math.cos(angleYW)
    const sinYW = Math.sin(angleYW)

    for (let i = 0; i < VERTICES_4D.length; i += 1) {
      const [x, y, z, w] = VERTICES_4D[i]

      // Rotação no plano XW
      const x1 = x * cosXW - w * sinXW
      const w1 = x * sinXW + w * cosXW

      // Rotação no plano YW
      const y1 = y * cosYW - w1 * sinYW
      const w2 = y * sinYW + w1 * cosYW

      // Projeção perspectiva de 4D para 3D
      const factor = 1 / (3.4 - w2)
      projected[i].set(
        x1 * factor * PROJECTION_SCALE,
        y1 * factor * PROJECTION_SCALE,
        z * factor * PROJECTION_SCALE,
      )
    }

    const attribute = geometry.getAttribute('position') as THREE.BufferAttribute
    for (let edgeIndex = 0; edgeIndex < EDGE_COUNT; edgeIndex += 1) {
      const [from, to] = EDGES[edgeIndex]
      const a = projected[from]
      const b = projected[to]

      attribute.setXYZ(edgeIndex * 2, a.x, a.y, a.z)
      attribute.setXYZ(edgeIndex * 2 + 1, b.x, b.y, b.z)
    }
    attribute.needsUpdate = true
  })

  return (
    <group rotation={[0.5, 0.72, 0]} visible={active}>
      <lineSegments geometry={geometry}>
        <lineBasicMaterial color="#cfd5d1" transparent opacity={0.5} depthWrite={false} />
      </lineSegments>
    </group>
  )
}

export default function TesseractCanvas() {
  const containerRef = useRef<HTMLDivElement>(null)
  const inView = useInView(containerRef)

  return (
    <div ref={containerRef} className="pointer-events-none absolute inset-0" aria-hidden="true">
      <Canvas
        orthographic
        flat
        frameloop={inView ? 'always' : 'demand'}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 80], zoom: 1, near: 0.1, far: 300 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'low-power',
          stencil: false,
        }}
        style={{ background: 'transparent' }}
      >
        <TesseractScene active={inView} />
      </Canvas>
    </div>
  )
}

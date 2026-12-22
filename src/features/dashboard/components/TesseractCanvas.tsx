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


const PROJECTION_SCALE = 38
const GROUP_ROTATION: [number, number, number] = [0.5, 0.72, 0]
const GROUP_EULER = new THREE.Euler(...GROUP_ROTATION)
const COLOR_FAR = new THREE.Color('#77827c')
const COLOR_NEAR = new THREE.Color('#e4e9e4')
const COLOR_ACCENT = new THREE.Color('#b4f342')

function TesseractScene({ active }: { active: boolean }) {
  const geometry = useMemo(() => {
    const result = new THREE.BufferGeometry()
    const positions = new Float32Array(VERTICES_4D.length * 3)
    const colors = new Float32Array(VERTICES_4D.length * 3)
    result.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    result.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    result.setIndex(EDGES.flatMap(([from, to]) => [from, to]))
    return result
  }, [])

  const elapsed = useRef(0)
  const projected = useMemo(
    () => Array.from({ length: 16 }, () => new THREE.Vector3()),
    [],
  )
  const viewPositions = useMemo(
    () => Array.from({ length: 16 }, () => new THREE.Vector3()),
    [],
  )
  const scratchColor = useMemo(() => new THREE.Color(), [])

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
      viewPositions[i].copy(projected[i]).applyEuler(GROUP_EULER)
    }

    let minDepth = Infinity
    let maxDepth = -Infinity
    for (let i = 0; i < viewPositions.length; i += 1) {
      const depth = viewPositions[i].z
      if (depth < minDepth) minDepth = depth
      if (depth > maxDepth) maxDepth = depth
    }
    const depthRange = Math.max(maxDepth - minDepth, 0.0001)

    const positionAttribute = geometry.getAttribute('position') as THREE.BufferAttribute
    const colorAttribute = geometry.getAttribute('color') as THREE.BufferAttribute

    for (let i = 0; i < viewPositions.length; i += 1) {
      const localPosition = projected[i]
      const depth = THREE.MathUtils.clamp((viewPositions[i].z - minDepth) / depthRange, 0, 1)
      const closeness = Math.pow(depth, 1.35)
      const accentMix = depth > 0.62 ? Math.pow((depth - 0.62) / 0.38, 2) * 0.32 : 0

      scratchColor.copy(COLOR_FAR).lerp(COLOR_NEAR, closeness).lerp(COLOR_ACCENT, accentMix)

      positionAttribute.setXYZ(i, localPosition.x, localPosition.y, localPosition.z)
      colorAttribute.setXYZ(i, scratchColor.r, scratchColor.g, scratchColor.b)
    }

    positionAttribute.needsUpdate = true
    colorAttribute.needsUpdate = true
  })

  return (
    <group rotation={GROUP_ROTATION} visible={active}>
      <lineSegments geometry={geometry}>
        <lineBasicMaterial vertexColors transparent opacity={0.56} depthWrite={false} />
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

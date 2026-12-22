import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useInView } from '../../../lib/hooks/useInView'

const VIEWBOX_WIDTH = 1280
const VIEWBOX_HEIGHT = 240
const MOON_CENTER_X = 885
const MOON_CENTER_Y = 270
const MOON_RADIUS = 240

type RingSpec = {
  cx: number
  cy: number
  rx: number
  ry: number
  tilt: number
  opacity: number
}

const RINGS: RingSpec[] = [
  { cx: 895, cy: 160, rx: 300, ry: 90, tilt: -18, opacity: 0.18 },
  { cx: 955, cy: 135, rx: 360, ry: 118, tilt: -12, opacity: 0.11 },
  { cx: 855, cy: 185, rx: 250, ry: 66, tilt: -26, opacity: 0.08 },
]

function createSeededRandom(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

/**
 * Textura lunar procedural gerada uma única vez em canvas 2D (baixo custo).
 */
function createMoonTexture() {
  const width = 512
  const height = 256
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const base = ctx.createLinearGradient(0, 0, width, height)
  base.addColorStop(0, '#7d817c')
  base.addColorStop(0.5, '#696d68')
  base.addColorStop(1, '#5d615c')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, width, height)

  const random = createSeededRandom(42)

  // Manchas escuras (maria), repetidas nas bordas para evitar costura no equador.
  for (let i = 0; i < 26; i += 1) {
    const x = random() * width
    const y = 20 + random() * (height - 40)
    const radiusX = 18 + random() * 52
    const radiusY = 12 + random() * 30
    const alpha = 0.08 + random() * 0.18

    for (const offset of [-width, 0, width]) {
      const gradient = ctx.createRadialGradient(x + offset, y, 2, x + offset, y, radiusX)
      gradient.addColorStop(0, `rgba(28, 32, 30, ${alpha})`)
      gradient.addColorStop(0.65, `rgba(34, 38, 36, ${alpha * 0.55})`)
      gradient.addColorStop(1, 'rgba(34, 38, 36, 0)')
      ctx.save()
      ctx.translate(x + offset, y)
      ctx.scale(1, radiusY / radiusX)
      ctx.translate(-(x + offset), -y)
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(x + offset, y, radiusX, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
  }

  // Crateras sutis com aro claro e interior escuro.
  for (let i = 0; i < 90; i += 1) {
    const x = random() * width
    const y = random() * height
    const r = 1.2 + random() * 7
    for (const offset of [-width, 0, width]) {
      ctx.beginPath()
      ctx.fillStyle = `rgba(20, 24, 22, ${0.08 + random() * 0.12})`
      ctx.arc(x + offset, y, r, 0, Math.PI * 2)
      ctx.fill()

      ctx.beginPath()
      ctx.strokeStyle = `rgba(220, 226, 220, ${0.05 + random() * 0.1})`
      ctx.lineWidth = 0.8
      ctx.arc(x + offset + r * 0.18, y + r * 0.18, r, 0, Math.PI * 2)
      ctx.stroke()
    }
  }

  // Granulação fina.
  for (let i = 0; i < 2600; i += 1) {
    const x = random() * width
    const y = random() * height
    const bright = random() > 0.5
    ctx.fillStyle = bright
      ? `rgba(235, 240, 235, ${0.02 + random() * 0.05})`
      : `rgba(10, 14, 12, ${0.02 + random() * 0.07})`
    ctx.fillRect(x, y, 1 + random() * 1.5, 1 + random() * 1.5)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.anisotropy = 1
  return texture
}

function buildRingGeometry({ cx, cy, rx, ry, tilt }: RingSpec) {
  const segments = 96
  const tiltX = Math.asin(Math.min(1, ry / rx))
  const cosTiltX = Math.cos(tiltX)
  const sinTiltX = Math.sin(tiltX)
  const rotationZ = (-tilt * Math.PI) / 180
  const cosZ = Math.cos(rotationZ)
  const sinZ = Math.sin(rotationZ)

  const points: THREE.Vector3[] = []
  for (let i = 0; i < segments; i += 1) {
    const angle = (i / segments) * Math.PI * 2
    const x = rx * Math.cos(angle)
    const y = -rx * Math.sin(angle) * sinTiltX
    const z = rx * Math.sin(angle) * cosTiltX

    const rotatedX = x * cosZ - y * sinZ
    const rotatedY = x * sinZ + y * cosZ

    points.push(new THREE.Vector3(cx + rotatedX, -(cy + rotatedY), z))
  }

  const geometry = new THREE.BufferGeometry().setFromPoints(points)
  return geometry
}

function MoonScene({ active }: { active: boolean }) {
  const { size } = useThree()
  const moonRef = useRef<THREE.Mesh>(null)
  const parallaxRef = useRef<THREE.Group>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const smoothed = useRef({ x: 0, y: 0 })

  const texture = useMemo(() => createMoonTexture(), [])
  const ringGeometries = useMemo(() => RINGS.map(buildRingGeometry), [])

  useEffect(() => {
    return () => {
      texture?.dispose()
      ringGeometries.forEach((geometry) => geometry.dispose())
    }
  }, [texture, ringGeometries])

  useEffect(() => {
    if (!active) return
    const finePointer = window.matchMedia('(pointer: fine)').matches
    if (!finePointer) return

    const onPointerMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [active])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const ease = Math.min(1, dt * 3)

    smoothed.current.x += (pointer.current.x - smoothed.current.x) * ease
    smoothed.current.y += (pointer.current.y - smoothed.current.y) * ease

    if (moonRef.current) {
      moonRef.current.rotation.y += dt * 0.03
    }

    if (parallaxRef.current) {
      parallaxRef.current.position.x = smoothed.current.x * 4
      parallaxRef.current.position.y = -smoothed.current.y * 2.5
    }
  })

  const rawScale = Math.max(size.width / VIEWBOX_WIDTH, size.height / VIEWBOX_HEIGHT)
  const scaleFactor = size.width < 640 ? 0.7 : 1
  const scale = rawScale * scaleFactor
  const offsetX = size.width - VIEWBOX_WIDTH * scale
  const offsetY = size.height - VIEWBOX_HEIGHT * scale

  return (
    <>
      <ambientLight intensity={0.08} />
      <directionalLight position={[-560, 580, 320]} intensity={3.6} color="#f1f4ee" />
      <directionalLight position={[260, -120, 180]} intensity={0.06} color="#8d968e" />

      <group
        position={[offsetX - size.width / 2, size.height / 2 - offsetY, 0]}
        scale={scale}
      >
        <group ref={parallaxRef}>
          <mesh
            ref={moonRef}
            position={[MOON_CENTER_X, -MOON_CENTER_Y, 0]}
            rotation={[0.12, 0.5, 0]}
          >
            <sphereGeometry args={[MOON_RADIUS, 48, 32]} />
            <meshStandardMaterial
              map={texture ?? undefined}
              bumpMap={texture ?? undefined}
              bumpScale={1.2}
              color="#b9beb8"
              roughness={0.97}
              metalness={0}
            />
          </mesh>

          {ringGeometries.map((geometry, index) => (
            <lineLoop key={RINGS[index].cx} geometry={geometry}>
              <lineBasicMaterial
                color="#ffffff"
                transparent
                opacity={RINGS[index].opacity}
                depthWrite={false}
              />
            </lineLoop>
          ))}
        </group>
      </group>
    </>
  )
}

export default function MoonOrbitCanvas() {
  const containerRef = useRef<HTMLDivElement>(null)
  const inView = useInView(containerRef)

  return (
    <div ref={containerRef} className="pointer-events-none absolute inset-0" aria-hidden="true">
      <Canvas
        orthographic
        flat
        frameloop={inView ? 'always' : 'demand'}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 900], zoom: 1, near: 0.1, far: 2500 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'low-power',
          stencil: false,
        }}
        style={{ background: 'transparent' }}
      >
        <MoonScene active={inView} />
      </Canvas>
    </div>
  )
}

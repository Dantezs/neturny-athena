import { useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useInView } from '../../../lib/hooks/useInView'

// Medidas tiradas da referência (canto inferior direito como âncora).
const VIEWBOX_WIDTH = 1280
const VIEWBOX_HEIGHT = 240
const MOON_CENTER_X = 981
const MOON_CENTER_Y = 406
const MOON_RADIUS = 366

const vertexShader = /* glsl */ `
  varying vec3 vPos;
  varying mat3 vRotation;
  void main() {
    vPos = normalize(position);
    vRotation = mat3(
      normalize(modelMatrix[0].xyz),
      normalize(modelMatrix[1].xyz),
      normalize(modelMatrix[2].xyz)
    );
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  varying vec3 vPos;
  varying mat3 vRotation;

  vec3 hash3(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.xxy + p.yxx) * p.zyx);
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash3(i).x, hash3(i + vec3(1,0,0)).x, f.x),
          mix(hash3(i + vec3(0,1,0)).x, hash3(i + vec3(1,1,0)).x, f.x), f.y),
      mix(mix(hash3(i + vec3(0,0,1)).x, hash3(i + vec3(1,0,1)).x, f.x),
          mix(hash3(i + vec3(0,1,1)).x, hash3(i + vec3(1,1,1)).x, f.x), f.y),
      f.z);
  }

  float fbm(vec3 p) {
    float sum = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      sum += amp * noise(p);
      p *= 2.13;
      amp *= 0.5;
    }
    return sum;
  }

  float craters(vec3 p, float freq) {
    vec3 x = p * freq;
    vec3 base = floor(x - 0.5);
    float h = 0.0;
    for (int i = 0; i < 8; i++) {
      vec3 cell = base + vec3(float(i & 1), float((i >> 1) & 1), float((i >> 2) & 1));
      vec3 rnd = hash3(cell);
      float r = 0.12 + 0.21 * rnd.x * rnd.x;
      float t = length(x - cell - hash3(cell + 19.7)) / r;
      if (t < 1.5) {
        float bowl = min(t * t - 1.0, 0.0);
        float rim = exp(-pow((t - 1.0) * 4.0, 2.0)) * smoothstep(1.5, 1.2, t);
        h += (bowl * 0.6 + rim * 0.45) * r / freq;
      }
    }
    return h;
  }

  float terrain(vec3 p) {
    vec3 warped = p + (noise(p * 11.0) - 0.5) * 0.025;
    return fbm(p * 5.0) * 0.045
      + fbm(p * 28.0) * 0.012
      + craters(warped, 7.0) * 0.32
      + craters(warped, 19.0) * 0.38
      + craters(warped, 47.0) * 0.4;
  }

  void main() {
    vec3 p = normalize(vPos);
    vec3 t1 = normalize(cross(p, vec3(0.31, 0.95, 0.07)));
    vec3 t2 = cross(p, t1);
    float e = 0.0018;
    float h = terrain(p);
    vec2 slope = vec2(terrain(p + t1 * e) - h, terrain(p + t2 * e) - h) / e;

    vec3 bumped = normalize(p - (t1 * slope.x + t2 * slope.y) * 1.1);
    vec3 n = normalize(vRotation * bumped);
    vec3 flatN = normalize(vRotation * p);

    // Luz rasante vinda da esquerda e um pouco de trás.
    vec3 light = normalize(vec3(-0.82, 0.55, -0.16));
    float lightDot = dot(flatN, light);
    float terminator = smoothstep(-0.05, 0.45, lightDot);
    float diffuse = max(dot(n, light), 0.0);

    float maria = smoothstep(0.35, 0.7, fbm(p * 2.4 + 4.0));
    float albedo = mix(0.42, 0.68, maria) + (noise(p * 190.0) - 0.5) * 0.22;
    float limb = pow(1.0 - clamp(flatN.z, 0.0, 1.0), 4.0);

    // Rebote ambiente verde-neon muito discreto vindo do painel inferior.
    vec3 bounceDir = normalize(vec3(0.35, -0.35, 0.87));
    float bounce = pow(clamp(1.0 - lightDot, 0.0, 1.0), 2.2)
      * (0.35 + 0.65 * max(dot(flatN, bounceDir), 0.0));
    vec3 bounceColor = vec3(0.70, 0.95, 0.26);

    float value = albedo * (diffuse * 0.95 + 0.04) * terminator + limb * terminator * 0.18;
    vec3 color = vec3(value) * vec3(0.98, 1.0, 0.98) + bounceColor * bounce * albedo * 0.055;
    float alpha = max(smoothstep(-0.08, 0.2, lightDot), bounce * 0.09);
    gl_FragColor = vec4(color, alpha);
  }
`

function MoonScene({ active }: { active: boolean }) {
  const { size } = useThree()
  const moonRef = useRef<THREE.Mesh>(null)
  const pointer = useRef({ x: 0, y: 0 })

  useEffect(() => {
    if (!active || !window.matchMedia('(pointer: fine)').matches) return
    const onPointerMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [active])

  useFrame((_, delta) => {
    const moon = moonRef.current
    if (!moon) return
    const dt = Math.min(delta, 0.05)
    const ease = Math.min(1, dt * 3)
    moon.rotation.y += dt * 0.015
    moon.position.x += (MOON_CENTER_X + pointer.current.x * 4 - moon.position.x) * ease
    moon.position.y += (-MOON_CENTER_Y - pointer.current.y * 2.5 - moon.position.y) * ease
  })

  const rawScale = Math.max(size.width / VIEWBOX_WIDTH, size.height / VIEWBOX_HEIGHT)
  const scale = rawScale * (size.width < 640 ? 0.7 : 1)
  const offsetX = size.width - VIEWBOX_WIDTH * scale
  const offsetY = size.height - VIEWBOX_HEIGHT * scale

  return (
    <group position={[offsetX - size.width / 2, size.height / 2 - offsetY, 0]} scale={scale}>
      <mesh ref={moonRef} position={[MOON_CENTER_X, -MOON_CENTER_Y, 0]} rotation={[0.12, 0.5, 0]}>
        <sphereGeometry args={[MOON_RADIUS, 96, 64]} />
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
        />
      </mesh>
    </group>
  )
}

function Sparkle({ x, y, size }: { x: number; y: number; size: number }) {
  const s = size
  const k = size * 0.14
  return (
    <path
      fill="#fff"
      d={`M${x} ${y - s}L${x + k} ${y - k}L${x + s} ${y}L${x + k} ${y + k}L${x} ${y + s}L${x - k} ${y + k}L${x - s} ${y}L${x - k} ${y - k}Z`}
    />
  )
}

/** Órbitas, linhas-guia e estrelas: em SVG ficam nítidas, com 1px. */
function OrbitOverlay() {
  return (
    <svg
      className="absolute inset-0 h-full w-full overflow-visible max-sm:origin-bottom-right max-sm:scale-[0.7]"
      viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
      preserveAspectRatio="xMaxYMax slice"
    >
      <g fill="none" stroke="#fff" strokeWidth="1" vectorEffect="non-scaling-stroke">
        <ellipse cx="856" cy="97" rx="189" ry="48" transform="rotate(-15 856 97)" opacity="0.55" />
        <ellipse
          className="orbit-sweep"
          cx="856"
          cy="97"
          rx="189"
          ry="48"
          transform="rotate(-15 856 97)"
          stroke="#b4f342"
          pathLength="100"
          strokeDasharray="0.9 99.1"
          opacity="0.6"
        />
        <ellipse cx="875" cy="89" rx="210" ry="62" transform="rotate(-15 875 89)" opacity="0.25" />
        <path d="M919 -60V240" opacity="0.3" />
        <path d="M1075 0V240M640 70H1280M640 177H1280M1161 0V240" opacity="0.05" />
        <path d="M1004 120h14M1011 113v14M1154 177h14M1161 170v14" opacity="0.35" />
      </g>
      <Sparkle x={919} y={125} size={8} />
      <Sparkle x={1075} y={49} size={6} />
      <Sparkle x={1038} y={49} size={3} />
    </svg>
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
        dpr={[1, 1.25]}
        camera={{ position: [0, 0, 2000], zoom: 1, near: 0.1, far: 5000 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power', stencil: false }}
        style={{ background: 'transparent' }}
      >
        <MoonScene active={inView} />
      </Canvas>
      <OrbitOverlay />
    </div>
  )
}

import { useId } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { cn } from '../../../lib/utils'
import type { KnowledgeMapData, KnowledgeNode, KnowledgeStatus } from '../../../domain/dashboard'
import {
  getNodeConnections,
  knowledgeStatusLabels,
} from '../../../domain/dashboard'

type KnowledgeConstellationProps = {
  map: KnowledgeMapData
  selectedId: string | null
  onSelect: (nodeId: string) => void
  newlyMasteredId?: string | null
}

type Point = {
  x: number
  y: number
}

type TrailShape =
  | { kind: 'path'; d: string; labelX: number; labelY: number }
  | {
      kind: 'ellipse'
      cx: number
      cy: number
      rx: number
      ry: number
      rotate: number
      labelX: number
      labelY: number
    }

const VIEW_WIDTH = 440
const VIEW_HEIGHT = 172
const PAD_X = 26
const PAD_TOP = 16
const PAD_BOTTOM = 10
const PLOT_WIDTH = VIEW_WIDTH - PAD_X * 2
const PLOT_HEIGHT = VIEW_HEIGHT - PAD_TOP - PAD_BOTTOM

const STATUS_RADIUS: Record<KnowledgeStatus, number> = {
  mastered: 6.2,
  'in-progress': 6.8,
  available: 5,
  locked: 4.2,
}

function createRandom(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

const BACKGROUND_STARS = (() => {
  const random = createRandom(0x0a7e)
  return Array.from({ length: 38 }, (_, index) => ({
    x: 10 + random() * (VIEW_WIDTH - 20),
    y: 8 + random() * (VIEW_HEIGHT - 16),
    r: 0.45 + random() * 0.8,
    opacity: 0.12 + random() * 0.34,
    twinkle: index % 5 === 0,
    delay: Math.round(random() * 2400),
  }))
})()

function toPoint(node: KnowledgeNode): Point {
  return {
    x: PAD_X + (node.x / 100) * PLOT_WIDTH,
    y: PAD_TOP + (node.y / 100) * PLOT_HEIGHT,
  }
}

function cross(origin: Point, a: Point, b: Point) {
  return (a.x - origin.x) * (b.y - origin.y) - (a.y - origin.y) * (b.x - origin.x)
}

function convexHull(points: Point[]): Point[] {
  if (points.length <= 1) return [...points]
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y)
  const lower: Point[] = []
  const upper: Point[] = []

  for (const point of sorted) {
    while (
      lower.length >= 2 &&
      cross(lower[lower.length - 2], lower[lower.length - 1], point) <= 0
    ) {
      lower.pop()
    }
    lower.push(point)
  }

  for (let index = sorted.length - 1; index >= 0; index--) {
    const point = sorted[index]
    while (
      upper.length >= 2 &&
      cross(upper[upper.length - 2], upper[upper.length - 1], point) <= 0
    ) {
      upper.pop()
    }
    upper.push(point)
  }

  lower.pop()
  upper.pop()
  return lower.concat(upper)
}

function midpoint(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
}

function smoothClosedPath(points: Point[]) {
  const last = points[points.length - 1]
  const first = points[0]
  const start = midpoint(last, first)
  let d = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)}`

  for (let index = 0; index < points.length; index++) {
    const current = points[index]
    const next = points[(index + 1) % points.length]
    const mid = midpoint(current, next)
    d += ` Q ${current.x.toFixed(1)} ${current.y.toFixed(1)} ${mid.x.toFixed(1)} ${mid.y.toFixed(1)}`
  }

  return `${d} Z`
}

function buildTrailShape(points: Point[]): TrailShape | null {
  if (points.length === 0) return null

  if (points.length === 1) {
    const [point] = points
    return {
      kind: 'ellipse',
      cx: point.x,
      cy: point.y,
      rx: 30,
      ry: 24,
      rotate: 0,
      labelX: point.x - 28,
      labelY: Math.max(10, point.y - 29),
    }
  }

  const hull = convexHull(points)
  if (hull.length < 3) {
    const [a, b] = points
    const cx = (a.x + b.x) / 2
    const cy = (a.y + b.y) / 2
    const distance = Math.hypot(b.x - a.x, b.y - a.y)
    const rx = distance / 2 + 30
    const ry = 30
    const rotate = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
    const radians = (rotate * Math.PI) / 180
    const cos = Math.cos(radians)
    const sin = Math.sin(radians)
    const xExtent = Math.hypot(rx * cos, ry * sin)
    const yExtent = Math.hypot(rx * sin, ry * cos)

    return {
      kind: 'ellipse',
      cx,
      cy,
      rx,
      ry,
      rotate,
      labelX: Math.max(4, cx - xExtent + 2),
      labelY: Math.max(10, cy - yExtent - 5),
    }
  }

  const centroid = {
    x: points.reduce((sum, point) => sum + point.x, 0) / points.length,
    y: points.reduce((sum, point) => sum + point.y, 0) / points.length,
  }

  const expanded = hull.map((point) => {
    const dx = point.x - centroid.x
    const dy = point.y - centroid.y
    const length = Math.hypot(dx, dy) || 1
    const margin = 18
    return {
      x: point.x + (dx / length) * margin,
      y: point.y + (dy / length) * margin,
    }
  })

  return {
    kind: 'path',
    d: smoothClosedPath(expanded),
    labelX: Math.max(4, Math.min(...expanded.map((point) => point.x)) + 2),
    labelY: Math.max(10, Math.min(...expanded.map((point) => point.y)) - 5),
  }
}

function getEdgeGeometry(from: Point, to: Point) {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = Math.hypot(dx, dy) || 1
  const ux = dx / length
  const uy = dy / length
  const px = -uy
  const py = ux

  const startX = from.x + ux * 13
  const startY = from.y + uy * 13
  const tipX = to.x - ux * 13.5
  const tipY = to.y - uy * 13.5
  const baseX = tipX - ux * 6.8
  const baseY = tipY - uy * 6.8

  return {
    x1: startX,
    y1: startY,
    x2: baseX,
    y2: baseY,
    arrow: `${tipX.toFixed(1)},${tipY.toFixed(1)} ${(baseX + px * 3).toFixed(1)},${(baseY + py * 3).toFixed(1)} ${(baseX - px * 3).toFixed(1)},${(baseY - py * 3).toFixed(1)}`,
  }
}

function handleNodeKeyDown(
  event: KeyboardEvent<SVGGElement>,
  nodeId: string,
  onSelect: (nodeId: string) => void,
) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    onSelect(nodeId)
  }
}

export function KnowledgeConstellation({
  map,
  selectedId,
  onSelect,
  newlyMasteredId = null,
}: KnowledgeConstellationProps) {
  const rawId = useId()
  const idPrefix = `knowledge-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const glowId = `${idPrefix}-glow`

  const pointsById = new Map(
    map.nodes.map((node) => [node.id, toPoint(node)] as const),
  )
  const connections = getNodeConnections(map, selectedId)

  const trailShapes = map.trails.flatMap((trail) => {
    const points = map.nodes
      .filter((node) => node.trailId === trail.id)
      .map((node) => pointsById.get(node.id))
      .filter((point): point is Point => Boolean(point))
    const shape = buildTrailShape(points)
    return shape ? [{ trail, shape }] : []
  })

  return (
    <svg
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      role="group"
      aria-label="Knowledge map. Select a star to inspect its prerequisites and mastery."
      className="block h-auto w-full overflow-visible select-none"
    >
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0%" stopColor="#e9f7d0" stopOpacity="0.95" />
          <stop offset="38%" stopColor="#b4f342" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#b4f342" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Céu de fundo: poeira estelar e eixos de leitura */}
      <g aria-hidden="true" className="pointer-events-none">
        <g fill="none" stroke="#ffffff" strokeOpacity="0.05">
          <circle cx="220" cy="110" r="148" strokeDasharray="1 7" />
          <circle cx="220" cy="110" r="204" strokeDasharray="1 11" />
          <path d="M220 0V230M0 111H440" strokeDasharray="2 9" />
        </g>

        {BACKGROUND_STARS.map((star, index) => (
          <circle
            key={index}
            cx={star.x}
            cy={star.y}
            r={star.r}
            fill="#ffffff"
            opacity={star.opacity}
            className={star.twinkle ? 'motion-twinkle' : undefined}
            style={
              star.twinkle
                ? {
                    '--twinkle-min': String(star.opacity * 0.5),
                    '--twinkle-max': String(Math.min(1, star.opacity * 1.9)),
                    animationDelay: `${star.delay}ms`,
                  } as CSSProperties
                : undefined
            }
          />
        ))}
      </g>

      {/* Constelações: agrupamentos suaves por trilha */}
      <g aria-hidden="true" className="pointer-events-none">
        {trailShapes.map(({ trail, shape }) => (
          <g key={trail.id}>
            {shape.kind === 'path' ? (
              <path
                d={shape.d}
                fill="rgb(180 243 66 / 0.022)"
                stroke="rgb(180 243 66 / 0.2)"
                strokeWidth="0.9"
                strokeDasharray="1.5 5"
              />
            ) : (
              <ellipse
                cx={shape.cx}
                cy={shape.cy}
                rx={shape.rx}
                ry={shape.ry}
                transform={`rotate(${shape.rotate.toFixed(1)} ${shape.cx.toFixed(1)} ${shape.cy.toFixed(1)})`}
                fill="rgb(180 243 66 / 0.022)"
                stroke="rgb(180 243 66 / 0.2)"
                strokeWidth="0.9"
                strokeDasharray="1.5 5"
              />
            )}
            <text
              x={shape.labelX}
              y={shape.labelY}
              fill="#a6b3ab"
              fillOpacity="0.9"
              fontFamily="var(--font-mono)"
              fontSize="9"
              fontWeight="600"
              letterSpacing="1.6"
            >
              {trail.label.toUpperCase()}
            </text>
          </g>
        ))}
      </g>

      {/* Arestas de pré-requisito com direção */}
      <g aria-hidden="true" className="pointer-events-none">
        {map.edges.map((edge) => {
          const from = pointsById.get(edge.from)
          const to = pointsById.get(edge.to)
          if (!from || !to) return null

          const isIncoming = edge.to === selectedId
          const isOutgoing = edge.from === selectedId
          const isHighlighted = isIncoming || isOutgoing
          const geometry = getEdgeGeometry(from, to)
          const stroke = isHighlighted
            ? isIncoming
              ? 'var(--color-primary)'
              : 'rgb(226 240 210)'
            : 'rgb(139 148 158)'
          const opacity = selectedId
            ? isHighlighted
              ? isIncoming
                ? 0.85
                : 0.6
              : 0.14
            : 0.3

          return (
            <g
              key={`${edge.from}-${edge.to}`}
              className="transition-opacity duration-300"
              opacity={opacity}
            >
              <line
                x1={geometry.x1}
                y1={geometry.y1}
                x2={geometry.x2}
                y2={geometry.y2}
                stroke={stroke}
                strokeWidth={isHighlighted ? 1.15 : 0.85}
                strokeDasharray={isHighlighted ? undefined : '2.5 3.5'}
              />
              <polygon points={geometry.arrow} fill={stroke} />
            </g>
          )
        })}
      </g>

      {/* Estrelas = conhecimentos */}
      <g>
        {map.nodes.map((node) => {
          const point = pointsById.get(node.id)
          if (!point) return null

          const isSelected = node.id === selectedId
          const isCurrent = node.id === map.currentNodeId
          const isDimmed = Boolean(selectedId) && !connections.neighbors.has(node.id)
          const isNew = newlyMasteredId === node.id
          const radius = STATUS_RADIUS[node.status]
          const isMastered = node.status === 'mastered'
          const isInProgress = node.status === 'in-progress'
          const isLocked = node.status === 'locked'
          const glowOpacity = 0.12 + (node.mastery / 100) * 0.5

          return (
            <g
              key={node.id}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              aria-label={`${node.label}. ${knowledgeStatusLabels[node.status]}, ${node.mastery}% mastery.`}
              className="star-node outline-none"
              style={{ opacity: isDimmed ? 0.36 : 1 }}
              onClick={() => onSelect(node.id)}
              onKeyDown={(event) => handleNodeKeyDown(event, node.id, onSelect)}
            >
              <title>
                {node.label} — {knowledgeStatusLabels[node.status]} ({node.mastery}%)
              </title>

              <circle cx={point.x} cy={point.y} r="19" fill="transparent" />

              {/* Halo de domínio */}
              <circle
                cx={point.x}
                cy={point.y}
                r={radius * 3.4}
                fill={`url(#${glowId})`}
                opacity={isDimmed ? glowOpacity * 0.5 : glowOpacity}
                className="pointer-events-none transition-opacity duration-300"
              />

              {isInProgress && (
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={radius + 1.5}
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth="1.1"
                  className="motion-star-pulse pointer-events-none"
                />
              )}

              {isCurrent && (
                <g className="pointer-events-none" aria-hidden="true">
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r="15"
                    fill="none"
                    stroke="var(--color-primary)"
                    strokeOpacity="0.45"
                    strokeWidth="0.8"
                    strokeDasharray="2 4"
                  />
                  <path
                    d={`M${point.x - 20} ${point.y}H${point.x - 16}M${point.x + 16} ${point.y}H${point.x + 20}M${point.x} ${point.y - 20}V${point.y - 16}M${point.x} ${point.y + 16}V${point.y + 20}`}
                    stroke="var(--color-primary)"
                    strokeOpacity="0.55"
                    strokeWidth="0.8"
                  />
                </g>
              )}

              {isSelected && (
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={radius + 5}
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeOpacity="0.85"
                  strokeWidth="0.9"
                  className="pointer-events-none"
                />
              )}

              {isNew && (
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={radius + 4}
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth="1.4"
                  className="motion-star-born pointer-events-none"
                />
              )}

              <circle
                cx={point.x}
                cy={point.y}
                r={radius}
                fill={
                  isMastered
                    ? '#e9f7d0'
                    : isInProgress
                      ? 'var(--color-primary)'
                      : isLocked
                        ? '#0a0e0d'
                        : '#dce6da'
                }
                fillOpacity={isLocked ? 1 : 0.95}
                stroke={
                  isLocked
                    ? '#5b6a61'
                    : isMastered
                      ? 'rgb(233 247 208 / 0.75)'
                      : isInProgress
                        ? 'var(--color-primary)'
                        : '#9fb0a5'
                }
                strokeWidth={isLocked ? 1 : 0.8}
                className="pointer-events-none transition-[fill,stroke] duration-300"
              />

              {isCurrent && (
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={radius * 0.38}
                  fill="#0a0e0d"
                  className="pointer-events-none"
                />
              )}

              <circle
                cx={point.x}
                cy={point.y}
                r={radius + 8}
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="1"
                strokeDasharray="2 2.5"
                className="star-focus-ring pointer-events-none"
              />

              <text
                x={point.x}
                y={point.y + radius + 14}
                textAnchor="middle"
                fontFamily="var(--font-sans)"
                fontSize="11"
                fontWeight={isSelected || isCurrent || isDimmed ? 600 : 500}
                fill={
                  isDimmed
                    ? '#7c8982'
                    : isSelected
                      ? '#ffffff'
                      : isMastered || isCurrent
                        ? '#f1f4f2'
                        : isLocked
                          ? '#9eaba3'
                          : '#dfe6e1'
                }
                stroke="#080b0a"
                strokeWidth="3.5"
                paintOrder="stroke"
                strokeLinejoin="round"
                className={cn(
                  'star-label pointer-events-none transition-[fill] duration-200',
                )}
              >
                {node.label}
              </text>
            </g>
          )
        })}
      </g>
    </svg>
  )
}

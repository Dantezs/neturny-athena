import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Layers, RotateCcw, Target, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../../../lib/utils'
import { formatDuration } from '../../../domain/dashboard'

type HeroOrbitLayerProps = {
  weeklyMinutes: number
  weeklyGoalMinutes: number
  weeklyGoalPercent: number
  streakDays: number
  projectTitle: string
  projectDone: number
  projectTotal: number
  projectPercent: number
  pendingReviews: number
  nextReviewTitle: string | null
  firstPendingReviewTitle: string | null
}

type Ellipse = {
  cx: number
  cy: number
  rx: number
  ry: number
  rotate: number
}

type HeroOrbitMarker = {
  id: string
  eyebrow: string
  value: string
  detail: string
  ariaLabel: string
  tone: string
  icon: LucideIcon
  x: number
  y: number
  labelX: number
  labelY: number
  labelAnchor: 'start' | 'end'
}

const INNER_ORBIT: Ellipse = { cx: 856, cy: 97, rx: 189, ry: 48, rotate: -15 }
const OUTER_ORBIT: Ellipse = { cx: 875, cy: 89, rx: 210, ry: 62, rotate: -15 }
const VIEWBOX_WIDTH = 1280
const VIEWBOX_HEIGHT = 240

function pointOnEllipse(orbit: Ellipse, angle: number) {
  const localX = orbit.rx * Math.cos(angle)
  const localY = orbit.ry * Math.sin(angle)
  const radians = (orbit.rotate * Math.PI) / 180
  return {
    x: orbit.cx + localX * Math.cos(radians) - localY * Math.sin(radians),
    y: orbit.cy + localX * Math.sin(radians) + localY * Math.cos(radians),
  }
}

export function HeroOrbitLayer({
  weeklyMinutes,
  weeklyGoalMinutes,
  weeklyGoalPercent,
  streakDays,
  projectTitle,
  projectDone,
  projectTotal,
  projectPercent,
  pendingReviews,
  nextReviewTitle,
  firstPendingReviewTitle,
}: HeroOrbitLayerProps) {
  const [transientId, setTransientId] = useState<string | null>(null)
  const [pinnedId, setPinnedId] = useState<string | null>(null)
  const activeId = transientId ?? pinnedId

  const weeklyPoint = pointOnEllipse(INNER_ORBIT, 1.5 * Math.PI)
  const projectPoint = pointOnEllipse(OUTER_ORBIT, 1.3 * Math.PI)
  const reviewPoint = pointOnEllipse(INNER_ORBIT, 1.1 * Math.PI)

  const reviewsDetail =
    pendingReviews > 0
      ? `${firstPendingReviewTitle ?? 'Review item'}${pendingReviews > 1 ? ` +${pendingReviews - 1}` : ''}${nextReviewTitle ? ` · Next: ${nextReviewTitle}` : ''}`
      : nextReviewTitle
        ? `Next: ${nextReviewTitle}`
        : 'Nothing scheduled'

  const markers: HeroOrbitMarker[] = [
    {
      id: 'weekly',
      eyebrow: 'Weekly goal',
      value: `${weeklyGoalPercent}%`,
      detail: `${formatDuration(weeklyMinutes)} of ${formatDuration(weeklyGoalMinutes)} · ${streakDays} day streak`,
      ariaLabel: `Weekly goal: ${weeklyGoalPercent}%, ${formatDuration(weeklyMinutes)} of ${formatDuration(weeklyGoalMinutes)} this week, ${streakDays} day streak.`,
      tone: '#b4f342',
      icon: Target,
      x: weeklyPoint.x,
      y: weeklyPoint.y,
      labelX: weeklyPoint.x + 15,
      labelY: weeklyPoint.y - 10,
      labelAnchor: 'start',
    },
    {
      id: 'project',
      eyebrow: 'Active project',
      value: `${projectPercent}%`,
      detail: `${projectTitle} · ${projectDone}/${projectTotal} steps`,
      ariaLabel: `Active project: ${projectTitle}, ${projectPercent}% complete, ${projectDone} of ${projectTotal} steps done.`,
      tone: '#e3ece0',
      icon: Layers,
      x: projectPoint.x,
      y: projectPoint.y,
      labelX: projectPoint.x - 15,
      labelY: projectPoint.y + 3,
      labelAnchor: 'end',
    },
    {
      id: 'reviews',
      eyebrow: 'Reviews due',
      value: String(pendingReviews),
      detail: reviewsDetail,
      ariaLabel: `Reviews: ${pendingReviews} pending. ${reviewsDetail}.`,
      tone: '#e7c27c',
      icon: RotateCcw,
      x: reviewPoint.x,
      y: reviewPoint.y,
      labelX: reviewPoint.x - 15,
      labelY: reviewPoint.y + 4,
      labelAnchor: 'end',
    },
  ]

  const activeMarker = markers.find((marker) => marker.id === activeId) ?? null

  const togglePin = (markerId: string) => {
    setPinnedId((current) => (current === markerId ? null : markerId))
    setTransientId(null)
  }

  const clearActive = () => {
    setTransientId(null)
    setPinnedId(null)
  }

  const handleMarkerKeyDown = (
    event: KeyboardEvent<SVGGElement>,
    markerId: string,
  ) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      togglePin(markerId)
    }
  }

  return (
    <div
      className="pointer-events-none absolute inset-0 z-40"
      onKeyDown={(event) => {
        if (event.key === 'Escape') clearActive()
      }}
    >
      <svg
        viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
        preserveAspectRatio="xMaxYMax slice"
        role="group"
        aria-label="Orbital summaries: weekly goal, active project and pending reviews."
        className="pointer-events-none absolute inset-0 h-full w-full origin-bottom-right overflow-visible max-sm:scale-[0.7]"
      >
        {/* Marcadores interativos (desktop/tablet largo) */}
        <g className="hidden lg:block">
          {markers.map((marker, index) => {
            const isActive = marker.id === activeId
            const isPinned = marker.id === pinnedId

            return (
              <g
                key={marker.id}
                role="button"
                tabIndex={0}
                aria-label={marker.ariaLabel}
                aria-pressed={isPinned}
                className="orbit-marker"
                style={{
                  pointerEvents: 'auto',
                  opacity: activeId && !isActive ? 0.52 : 1,
                }}
                onMouseEnter={() => setTransientId(marker.id)}
                onMouseLeave={() =>
                  setTransientId((current) =>
                    current === marker.id ? null : current,
                  )
                }
                onFocus={() => setTransientId(marker.id)}
                onBlur={() =>
                  setTransientId((current) =>
                    current === marker.id ? null : current,
                  )
                }
                onClick={() => togglePin(marker.id)}
                onKeyDown={(event) => handleMarkerKeyDown(event, marker.id)}
              >
                <circle cx={marker.x} cy={marker.y} r="34" fill="transparent" />

                <circle
                  cx={marker.x}
                  cy={marker.y}
                  r="11.5"
                  fill="none"
                  stroke={marker.tone}
                  strokeWidth="1"
                  strokeOpacity="0.5"
                  className="motion-marker-ping"
                  style={{ animationDelay: `${index * 800}ms` }}
                />

                <circle
                  cx={marker.x}
                  cy={marker.y}
                  r="19"
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth="1.1"
                  strokeDasharray="2 2.5"
                  className="orbit-marker-focus"
                />

                {isActive && (
                  <circle
                    cx={marker.x}
                    cy={marker.y}
                    r="16"
                    fill="none"
                    stroke={marker.tone}
                    strokeOpacity="0.35"
                    strokeWidth="1"
                  />
                )}

                <circle
                  cx={marker.x}
                  cy={marker.y}
                  r="10.5"
                  fill="#060908"
                  stroke={marker.tone}
                  strokeOpacity={isActive ? 1 : 0.78}
                  strokeWidth={isActive ? 1.5 : 1.1}
                />
                <circle
                  cx={marker.x}
                  cy={marker.y}
                  r={isActive ? 3.8 : 2.8}
                  fill={marker.tone}
                />

                <text
                  x={marker.labelX}
                  y={marker.labelY}
                  textAnchor={marker.labelAnchor}
                  fill={isActive ? '#f3f4f6' : marker.tone}
                  fillOpacity={isActive ? 1 : 0.92}
                  fontFamily="var(--font-mono)"
                  fontSize="10.5"
                  fontWeight="600"
                  letterSpacing="0.6"
                  stroke="#060908"
                  strokeWidth="3.5"
                  paintOrder="stroke"
                  strokeLinejoin="round"
                  className="select-none transition-[fill] duration-200"
                >
                  {marker.value}
                </text>
              </g>
            )
          })}
        </g>
      </svg>

      {/* Alternativa compacta e acessível em telas estreitas */}
      <div className="pointer-events-auto absolute right-3 top-3 z-30 flex items-center gap-2 lg:hidden">
        {markers.map((marker) => {
          const Icon = marker.icon
          const isActive = marker.id === activeId
          const isPinned = marker.id === pinnedId

          return (
            <button
              key={marker.id}
              type="button"
              aria-label={marker.ariaLabel}
              aria-pressed={isPinned}
              onMouseEnter={() => setTransientId(marker.id)}
              onMouseLeave={() =>
                setTransientId((current) =>
                  current === marker.id ? null : current,
                )
              }
              onFocus={() => setTransientId(marker.id)}
              onBlur={() =>
                setTransientId((current) =>
                  current === marker.id ? null : current,
                )
              }
              onClick={() => togglePin(marker.id)}
              className={cn(
                'flex h-9 items-center gap-2 border px-2.5 backdrop-blur-sm transition-[border-color,background-color,color] duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/70',
                isActive
                  ? 'bg-[#070a09]/90 text-foreground'
                  : 'border-line bg-[#070a09]/75 text-muted-strong hover:text-foreground',
              )}
              style={
                isActive
                  ? {
                      borderColor: `${marker.tone}80`,
                      boxShadow: `0 0 0 1px ${marker.tone}18, 0 0 16px ${marker.tone}14`,
                    }
                  : undefined
              }
            >
              <Icon
                className="h-4 w-4"
                strokeWidth={1.8}
                style={{ color: marker.tone }}
              />
              <span className="hud text-[11px] font-semibold tracking-[0.04em] tabular-nums">
                {marker.value}
              </span>
            </button>
          )
        })}
      </div>

      {activeMarker && (
        <div
          role="status"
          aria-live="polite"
          className="motion-panel pointer-events-auto absolute right-3 top-[56px] z-40 w-[250px] max-w-[calc(100%-1.5rem)] border border-line-strong bg-[#070a09]/95 p-4 shadow-[inset_0_1px_0_rgb(255_255_255/0.05),0_18px_40px_rgba(0,0,0,0.6)] backdrop-blur-md lg:right-6 lg:top-[58px] lg:w-[280px]"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: activeMarker.tone }}
              />
              <span
                className="hud text-[11px] font-semibold tracking-[0.12em]"
                style={{ color: activeMarker.tone }}
              >
                {activeMarker.eyebrow}
              </span>
            </div>
            <button
              type="button"
              aria-label="Close orbital details"
              onClick={clearActive}
              className="-mr-1.5 -mt-1.5 flex h-8 w-8 items-center justify-center text-muted-strong transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/60"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-1.5">
            <span className="text-[32px] font-semibold leading-none tracking-[-0.02em] text-foreground tabular-nums">
              {activeMarker.value}
            </span>
          </div>

          <p className="mt-2 text-[12.5px] font-medium leading-snug text-muted-strong">
            {activeMarker.detail}
          </p>
        </div>
      )}
    </div>
  )
}

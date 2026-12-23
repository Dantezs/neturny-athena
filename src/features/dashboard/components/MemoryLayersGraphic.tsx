import { useId } from 'react'
import { cn } from '../../../lib/utils'

type MemoryLayersGraphicProps = {
  className?: string
}

const layers = [8, 29, 50, 71, 92]

/**
 * Diagrama isométrico em wireframe de camadas de memória sobrepostas.
 * As camadas se separam levemente no hover (respeitando movimento reduzido).
 */
export function MemoryLayersGraphic({ className }: MemoryLayersGraphicProps) {
  const clipId = useId()

  return (
    <svg
      viewBox="0 0 140 150"
      fill="none"
      aria-hidden="true"
      className={cn('memory-stack', className)}
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M70 8 124 35 70 62 16 35Z" />
        </clipPath>
      </defs>

      <g
        stroke="#c3c9c4"
        strokeOpacity="0.68"
        strokeWidth="0.9"
        fill="#0a0e0d"
        fillOpacity="0.92"
      >
        {layers.map((y) => (
          <g key={y} className="memory-layer">
            <path
              d={`M70 ${y} 124 ${y + 27} 70 ${y + 54} 16 ${y + 27}Z`}
            />
          </g>
        ))}
      </g>

      <g
        clipPath={`url(#${clipId})`}
        stroke="#c3c9c4"
        strokeOpacity="0.28"
        strokeWidth="0.7"
      >
        <g transform="matrix(0.5 0.25 0.5 -0.25 16 35)">
          {[18, 36, 54, 72, 90].map((v) => (
            <g key={v}>
              <line x1={v} y1="0" x2={v} y2="108" />
              <line x1="0" y1={v} x2="108" y2={v} />
            </g>
          ))}
        </g>
      </g>

      <line
        x1="131"
        y1="72"
        x2="131"
        y2="120"
        stroke="#c3c9c4"
        strokeOpacity="0.2"
        strokeDasharray="2 3"
      />
      <line
        x1="9"
        y1="72"
        x2="9"
        y2="98"
        stroke="#c3c9c4"
        strokeOpacity="0.14"
        strokeDasharray="2 3"
      />
    </svg>
  )
}

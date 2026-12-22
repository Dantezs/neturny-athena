import type { CSSProperties } from 'react'

function twinkle(min: number, max: number): CSSProperties {
  return {
    '--twinkle-min': String(min),
    '--twinkle-max': String(max),
  } as CSSProperties
}

/**
 * Elementos técnicos 2D do hero (linha-guia e miras) sobrepostos ao planeta 3D.
 * Compartilham o mesmo sistema de coordenadas do SVG de fallback.
 */
export function MoonOrbitOverlay() {
  return (
    <svg
      viewBox="0 0 1280 240"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full origin-bottom-right scale-[0.7] sm:scale-100"
    >
      <line x1="920" y1="0" x2="920" y2="300" stroke="#ffffff" strokeOpacity="0.1" />

      <g fill="#ffffff">
        <path
          d="M0 -7 L1.2 -1.2 L7 0 L1.2 1.2 L0 7 L-1.2 1.2 L-7 0 L-1.2 -1.2 Z"
          transform="translate(1075 55)"
          className="motion-twinkle"
          style={twinkle(0.55, 0.9)}
        />
        <path
          d="M0 -8 L1.4 -1.4 L8 0 L1.4 1.4 L0 8 L-1.4 1.4 L-8 0 L-1.4 -1.4 Z"
          transform="translate(919 128)"
          className="motion-twinkle [animation-delay:900ms]"
          style={twinkle(0.65, 1)}
        />
        <path
          d="M0 -5 L0.9 -0.9 L5 0 L0.9 0.9 L0 5 L-0.9 0.9 L-5 0 L-0.9 -0.9 Z"
          transform="translate(1005 112)"
          className="motion-twinkle [animation-delay:1700ms]"
          style={twinkle(0.45, 0.8)}
        />
        <circle
          cx="1180"
          cy="40"
          r="1.2"
          className="motion-twinkle [animation-delay:600ms]"
          style={twinkle(0.2, 0.45)}
        />
        <circle
          cx="700"
          cy="32"
          r="1"
          className="motion-twinkle [animation-delay:1300ms]"
          style={twinkle(0.15, 0.35)}
        />
      </g>
    </svg>
  )
}

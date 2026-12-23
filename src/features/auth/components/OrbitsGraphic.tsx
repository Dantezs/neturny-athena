import { useMemo } from 'react'
import { getMoonDataUrl } from '../../../lib/moon'

export function OrbitsGraphic() {
  const moonUrl = useMemo(() => getMoonDataUrl(), [])

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 800 800"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      className="absolute inset-0 h-full w-full"
    >
      <defs>
        <radialGradient id="moon-shade" cx="35%" cy="28%" r="75%">
          <stop offset="0" stopColor="#2c332e" />
          <stop offset="1" stopColor="#090b0a" />
        </radialGradient>
        <clipPath id="moon-clip">
          <circle cx="400" cy="400" r="170" />
        </clipPath>
      </defs>

      <g clipPath="url(#moon-clip)">
        <circle cx="400" cy="400" r="170" fill="url(#moon-shade)" />
        <image href={moonUrl} x="230" y="230" width="340" height="340" />
      </g>

      <g stroke="#dfe8e1" strokeOpacity=".13">
        <circle cx="400" cy="400" r="230" />
        <circle cx="400" cy="400" r="320" />
        <circle cx="400" cy="400" r="420" />
      </g>

      <g className="orbit-spin">
        <circle cx="630" cy="400" r="5" fill="#b4f23c" />
        <circle cx="630" cy="400" r="12" stroke="#b4f23c" strokeOpacity=".4" />
      </g>

      <g className="orbit-spin-reverse">
        <circle cx="174" cy="174" r="4" fill="#eef1ee" />
      </g>
    </svg>
  )
}

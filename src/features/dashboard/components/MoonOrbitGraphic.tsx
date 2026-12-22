/**
 * Ilustração do hero: lua texturizada, anéis orbitais e marcadores técnicos.
 * SVG estático (sem WebGL) para manter a fidelidade visual com baixo custo.
 */
export function MoonOrbitGraphic() {
  return (
    <svg
      viewBox="0 0 1280 300"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full origin-bottom-right scale-[0.7] sm:scale-100"
    >
      <defs>
        <radialGradient id="moon-base" cx="36%" cy="24%" r="85%">
          <stop offset="0%" stopColor="#959c96" />
          <stop offset="28%" stopColor="#6a716b" />
          <stop offset="58%" stopColor="#3f4641" />
          <stop offset="82%" stopColor="#1d2320" />
          <stop offset="100%" stopColor="#090d0b" />
        </radialGradient>

        <radialGradient id="moon-shade" cx="32%" cy="20%" r="90%">
          <stop offset="48%" stopColor="#000000" stopOpacity="0" />
          <stop offset="80%" stopColor="#000000" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.9" />
        </radialGradient>

        <clipPath id="moon-clip">
          <circle cx="885" cy="270" r="240" />
        </clipPath>

        <filter id="moon-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="3"
            seed="8"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.6" />
          </feComponentTransfer>
          <feComposite operator="in" in2="SourceAlpha" />
        </filter>

        <filter id="moon-mottle" x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.006 0.01"
            numOctaves="4"
            seed="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.9" />
          </feComponentTransfer>
          <feComposite operator="in" in2="SourceAlpha" />
        </filter>

        <filter id="crater-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" />
        </filter>

        <filter id="moon-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
      </defs>

      {/* Halo suave atrás da lua */}
      <circle
        cx="885"
        cy="270"
        r="228"
        fill="#7f8a80"
        opacity="0.08"
        filter="url(#moon-glow)"
      />

      {/* Corpo da lua */}
      <g>
        <circle cx="885" cy="270" r="240" fill="url(#moon-base)" />

        <g clipPath="url(#moon-clip)">
          <circle
            cx="885"
            cy="270"
            r="240"
            fill="#8b928c"
            filter="url(#moon-mottle)"
            opacity="0.55"
            style={{ mixBlendMode: 'soft-light' }}
          />
          <circle
            cx="885"
            cy="270"
            r="240"
            fill="#ffffff"
            filter="url(#moon-grain)"
            opacity="0.16"
            style={{ mixBlendMode: 'overlay' }}
          />

          {/* Crateras suaves */}
          <g
            filter="url(#crater-soft)"
            stroke="#d5dbd5"
            strokeOpacity="0.1"
            fill="#0d1210"
            fillOpacity="0.25"
          >
            <ellipse cx="815" cy="120" rx="30" ry="16" transform="rotate(-18 815 120)" />
            <ellipse cx="945" cy="160" rx="42" ry="24" transform="rotate(-12 945 160)" />
            <ellipse cx="740" cy="190" rx="20" ry="11" transform="rotate(-20 740 190)" />
            <ellipse cx="1005" cy="105" rx="16" ry="9" />
            <ellipse cx="875" cy="70" rx="12" ry="7" />
            <ellipse cx="1000" cy="217" rx="28" ry="15" />
            <ellipse cx="755" cy="255" rx="24" ry="13" />
            <ellipse cx="840" cy="205" rx="11" ry="6" />
            <ellipse cx="915" cy="235" rx="18" ry="10" />
          </g>
        </g>

        <circle cx="885" cy="270" r="240" fill="url(#moon-shade)" />
        <circle
          cx="885"
          cy="270"
          r="239.5"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.07"
        />
      </g>

      {/* Anéis orbitais */}
      <g fill="none" stroke="#ffffff">
        <ellipse
          cx="895"
          cy="160"
          rx="300"
          ry="90"
          transform="rotate(-18 895 160)"
          strokeOpacity="0.16"
        />
        <ellipse
          cx="955"
          cy="135"
          rx="360"
          ry="118"
          transform="rotate(-12 955 135)"
          strokeOpacity="0.1"
        />
        <ellipse
          cx="855"
          cy="185"
          rx="250"
          ry="66"
          transform="rotate(-26 855 185)"
          strokeOpacity="0.08"
        />
      </g>

      {/* Linha-guia vertical */}
      <line x1="920" y1="0" x2="920" y2="300" stroke="#ffffff" strokeOpacity="0.1" />

      {/* Estrelas / miras */}
      <g fill="#ffffff">
        <path
          d="M0 -7 L1.2 -1.2 L7 0 L1.2 1.2 L0 7 L-1.2 1.2 L-7 0 L-1.2 -1.2 Z"
          transform="translate(1075 55)"
          opacity="0.8"
        />
        <path
          d="M0 -8 L1.4 -1.4 L8 0 L1.4 1.4 L0 8 L-1.4 1.4 L-8 0 L-1.4 -1.4 Z"
          transform="translate(919 128)"
          opacity="0.9"
        />
        <path
          d="M0 -5 L0.9 -0.9 L5 0 L0.9 0.9 L0 5 L-0.9 0.9 L-5 0 L-0.9 -0.9 Z"
          transform="translate(1005 112)"
          opacity="0.65"
        />
        <circle cx="1180" cy="40" r="1.2" opacity="0.3" />
        <circle cx="700" cy="32" r="1" opacity="0.22" />
      </g>
    </svg>
  )
}

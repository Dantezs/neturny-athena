/**
 * Ilustração do hero: lua texturizada, anéis orbitais e marcadores técnicos.
 * SVG estático (sem WebGL): textura lunar gerada por camadas de ruído fractal.
 */
export function MoonOrbitGraphic() {
  return (
    <svg
      viewBox="0 0 1280 240"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full origin-bottom-right scale-[0.7] sm:scale-100"
    >
      <defs>
        <radialGradient id="moon-base" cx="24%" cy="16%" r="100%">
          <stop offset="0%" stopColor="#444844" />
          <stop offset="30%" stopColor="#363a37" />
          <stop offset="60%" stopColor="#252927" />
          <stop offset="85%" stopColor="#101312" />
          <stop offset="100%" stopColor="#060807" />
        </radialGradient>

        <radialGradient id="moon-shade" cx="24%" cy="14%" r="100%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0" />
          <stop offset="28%" stopColor="#000000" stopOpacity="0" />
          <stop offset="50%" stopColor="#000000" stopOpacity="0.3" />
          <stop offset="72%" stopColor="#000000" stopOpacity="0.7" />
          <stop offset="90%" stopColor="#000000" stopOpacity="0.93" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.98" />
        </radialGradient>

        <linearGradient id="moon-limb" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#e8ece9" stopOpacity="0.5" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.4" />
        </linearGradient>

        <clipPath id="moon-clip">
          <circle cx="885" cy="270" r="240" />
        </clipPath>

        {/* Grandes manchas (maria) */}
        <filter id="lunar-maria" x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.005 0.008"
            numOctaves="5"
            seed="14"
            stitchTiles="stitch"
          />
          <feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 1" />
          <feComponentTransfer>
            <feFuncR type="linear" slope="1.05" intercept="-0.28" />
            <feFuncG type="linear" slope="1.05" intercept="-0.28" />
            <feFuncB type="linear" slope="1.05" intercept="-0.28" />
          </feComponentTransfer>
          <feComposite operator="in" in2="SourceAlpha" />
        </filter>

        {/* Relevo médio */}
        <filter id="lunar-terrain" x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.06 0.08"
            numOctaves="4"
            seed="5"
            stitchTiles="stitch"
          />
          <feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 1" />
          <feComponentTransfer>
            <feFuncR type="linear" slope="1.7" intercept="-0.45" />
            <feFuncG type="linear" slope="1.7" intercept="-0.45" />
            <feFuncB type="linear" slope="1.7" intercept="-0.45" />
          </feComponentTransfer>
          <feComposite operator="in" in2="SourceAlpha" />
        </filter>

        {/* Granulação fina */}
        <filter id="lunar-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.7"
            numOctaves="2"
            seed="9"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="1" />
          </feComponentTransfer>
          <feComposite operator="in" in2="SourceAlpha" />
        </filter>

        <filter id="crater-soft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>

        <filter id="moon-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
      </defs>

      {/* Halo tênue atrás da lua */}
      <circle
        cx="885"
        cy="270"
        r="226"
        fill="#8d968e"
        opacity="0.07"
        filter="url(#moon-glow)"
      />

      {/* Corpo da lua */}
      <g>
        <circle cx="885" cy="270" r="240" fill="url(#moon-base)" />

        <g clipPath="url(#moon-clip)">
          {/* Manchas escuras (maria) */}
          <circle
            cx="885"
            cy="270"
            r="240"
            fill="#ffffff"
            filter="url(#lunar-maria)"
            opacity="0.55"
          />

          {/* Relevo / mottling médio (dá contraste e profundidade) */}
          <circle
            cx="885"
            cy="270"
            r="240"
            fill="#ffffff"
            filter="url(#lunar-terrain)"
            opacity="0.45"
            style={{ mixBlendMode: 'overlay' }}
          />

          {/* Granulação fotográfica */}
          <circle
            cx="885"
            cy="270"
            r="240"
            fill="#ffffff"
            filter="url(#lunar-grain)"
            opacity="0.22"
            style={{ mixBlendMode: 'overlay' }}
          />

          {/* Crateras sutis */}
          <g filter="url(#crater-soft)" fill="#0b0f0d" fillOpacity="0.16">
            <ellipse cx="808" cy="112" rx="14" ry="9" transform="rotate(-18 808 112)" />
            <ellipse cx="900" cy="150" rx="19" ry="12" transform="rotate(-10 900 150)" />
            <ellipse cx="742" cy="178" rx="10" ry="6" transform="rotate(-20 742 178)" />
            <ellipse cx="1002" cy="106" rx="9" ry="5" />
            <ellipse cx="867" cy="72" rx="7" ry="4" />
            <ellipse cx="995" cy="205" rx="13" ry="8" />
            <ellipse cx="762" cy="242" rx="11" ry="7" />
            <ellipse cx="838" cy="198" rx="6" ry="4" />
            <ellipse cx="920" cy="232" rx="9" ry="5" />
            <ellipse cx="965" cy="170" rx="8" ry="5" />
            <ellipse cx="800" cy="165" rx="6" ry="4" />
            <ellipse cx="860" cy="120" rx="5" ry="3" />
            <ellipse cx="1022" cy="150" rx="5" ry="3" />
            <ellipse cx="780" cy="90" rx="5" ry="3" />
            <ellipse cx="930" cy="86" rx="4" ry="3" />
          </g>

          {/* Pequenos pontos claros de crateras */}
          <g fill="#d9ded9" fillOpacity="0.14">
            <circle cx="815" cy="108" r="2" />
            <circle cx="895" cy="145" r="2.5" />
            <circle cx="998" cy="102" r="1.6" />
            <circle cx="870" cy="68" r="1.4" />
            <circle cx="990" cy="200" r="2" />
            <circle cx="757" cy="238" r="1.6" />
            <circle cx="917" cy="228" r="1.8" />
            <circle cx="960" cy="166" r="1.4" />
          </g>
        </g>

        {/* Sombra / terminador */}
        <circle cx="885" cy="270" r="240" fill="url(#moon-shade)" />
        {/* Borda iluminada no limbo superior-esquerdo */}
        <circle
          cx="885"
          cy="270"
          r="239.5"
          fill="none"
          stroke="url(#moon-limb)"
          strokeWidth="1.2"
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
          strokeOpacity="0.18"
        />
        <ellipse
          cx="955"
          cy="135"
          rx="360"
          ry="118"
          transform="rotate(-12 955 135)"
          strokeOpacity="0.11"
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

type TesseractGraphicProps = {
  className?: string
}

/**
 * Cubo isométrico em wireframe (tesseract) usado no card "Next in Sequence".
 */
export function TesseractGraphic({ className }: TesseractGraphicProps) {
  return (
    <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
      <g stroke="#cfd5d1" strokeOpacity="0.5" strokeWidth="0.8">
        {/* Cubo externo */}
        <path d="M40 8 68 24 68 56 40 72 12 56 12 24Z" />
        <path d="M12 24 40 40 68 24M40 40v32" />

        {/* Cubo interno */}
        <path d="M40 25.6 52.6 32.8 52.6 47.2 40 54.4 27.4 47.2 27.4 32.8Z" />
        <path d="M27.4 32.8 40 40 52.6 32.8M40 40v14.4" />

        {/* Arestas de conexão */}
        <path d="M40 8v17.6M68 24 52.6 32.8M68 56 52.6 47.2M40 72V54.4M12 56l15.4-8.8M12 24l15.4 8.8" />
      </g>
    </svg>
  )
}

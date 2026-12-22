type AthenaMarkProps = {
  className?: string
}

/**
 * Monograma geométrico do Athena (A estilizado em traço).
 */
export function AthenaMark({ className }: AthenaMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M4 27 15 5M17 5l11 22M16 5v6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <path d="M10.5 20h11" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

import type { ReactNode } from 'react'

type CardHeaderProps = {
  title: string
  right?: ReactNode
}

export function CardHeader({ title, right }: CardHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <span className="h-[1.5px] w-4 bg-primary" />
        <h2 className="hud text-[10px] tracking-[0.16em] text-foreground/90">
          {title}
        </h2>
      </div>
      {right}
    </div>
  )
}

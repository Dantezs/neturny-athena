import type { ReactNode } from 'react'

type CardHeaderProps = {
  title: string
  right?: ReactNode
}

export function CardHeader({ title, right }: CardHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <span className="h-[2px] w-5 bg-primary" />
        <h2 className="hud text-[12.5px] font-semibold tracking-[0.12em] text-foreground">
          {title}
        </h2>
      </div>
      {right}
    </div>
  )
}

import { ArrowRight } from 'lucide-react'
import { cn } from '../../../lib/utils'
import { CardHeader } from './CardHeader'

type MapNodeProps = {
  lines: string[]
  dot: 'primary' | 'light'
}

function MapNode({ lines, dot }: MapNodeProps) {
  return (
    <div className="relative flex min-h-11 items-center justify-center rounded-[3px] border border-line-strong bg-[#0a0e0d] px-3.5 py-2 text-center">
      <span
        className={cn(
          'absolute right-1.5 top-1.5 h-1 w-1 rounded-full',
          dot === 'primary' ? 'bg-primary' : 'bg-foreground/75',
        )}
      />
      <span className="text-[10.5px] leading-[1.25] text-foreground/90">
        {lines.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </span>
    </div>
  )
}

export function KnowledgeMapCard() {
  return (
    <article className="card-surface flex min-w-0 flex-col p-4 md:p-[18px]">
      <CardHeader
        title="Knowledge Map"
        right={
          <span className="hud flex items-center gap-1.5 text-[10px] tracking-[0.14em] text-muted-strong">
            Explore
            <ArrowRight className="h-3 w-3" />
          </span>
        }
      />

      <div className="flex min-w-0 flex-1 items-center overflow-x-auto">
        <div className="relative mx-auto flex w-full min-w-[420px] max-w-[470px] items-center pb-14 pt-4">
          {/* Nó atual */}
          <div className="relative flex flex-col items-center">
            <div className="relative flex h-11 w-[52px] items-center justify-center rounded-[3px] border border-primary bg-[#0a0e0d]">
              <span className="text-[17px] font-medium leading-none text-foreground">
                C
              </span>
              <span className="absolute right-1.5 top-1.5 h-1 w-1 rounded-full bg-primary" />
            </div>
            <div className="absolute left-1/2 top-full flex -translate-x-1/2 flex-col items-center">
              <span className="h-7 w-px border-l border-dashed border-primary/60" />
              <span className="hud whitespace-nowrap text-[8px] tracking-[0.16em] text-primary">
                You are here
              </span>
            </div>
          </div>

          <span className="h-px min-w-3 flex-1 bg-line-strong" />
          <MapNode lines={['Computer', 'Architecture']} dot="primary" />
          <span className="h-px min-w-3 flex-1 bg-line-strong" />
          <MapNode lines={['Operating', 'Systems']} dot="light" />
          <span className="h-px min-w-3 flex-1 bg-line-strong" />
          <MapNode lines={['AI', 'Systems']} dot="primary" />
        </div>
      </div>
    </article>
  )
}

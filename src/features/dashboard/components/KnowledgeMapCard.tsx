import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { cn } from '../../../lib/utils'
import type { KnowledgeMapData, KnowledgeMapNode } from '../../../domain/dashboard'
import { CardHeader } from './CardHeader'

type MapNodeProps = {
  lines: string[]
  dot: KnowledgeMapNode['dot']
}

function MapNode({ lines, dot }: MapNodeProps) {
  return (
    <div className="relative flex min-h-11 items-center justify-center rounded-[3px] border border-line-strong bg-[#0a0e0d] px-3.5 py-2 text-center shadow-[inset_0_1px_0_rgb(255_255_255/0.04)]">
      <span
        className={cn(
          'absolute right-1.5 top-1.5 h-1 w-1 rounded-full',
          dot === 'primary'
            ? 'bg-primary shadow-[0_0_4px_rgb(180_243_66/0.35)]'
            : 'bg-foreground/75',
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

type KnowledgeMapCardProps = {
  map: KnowledgeMapData
}

export function KnowledgeMapCard({ map }: KnowledgeMapCardProps) {
  return (
    <article
      className="card-surface motion-rise flex min-w-0 flex-col p-4 md:p-[18px]"
      style={{ animationDelay: '90ms' }}
    >
      <CardHeader
        title="Knowledge Map"
        right={
          <Link
            to="/paths"
            aria-label="Explore knowledge map"
            className="hud flex items-center gap-1.5 text-[10px] tracking-[0.14em] text-muted-strong transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0e0d]"
          >
            Explore
            <ArrowRight className="h-3 w-3" />
          </Link>
        }
      />

      <div className="flex min-w-0 flex-1 items-center overflow-x-auto">
        <div className="relative mx-auto flex w-full min-w-[420px] max-w-[470px] items-center pb-14 pt-4">
          {/* Nó atual */}
          <div className="relative flex flex-col items-center">
            <div className="relative flex h-11 w-[52px] items-center justify-center rounded-[3px] border border-primary bg-[#0a0e0d] shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_0_0_1px_rgb(180_243_66/0.06)]">
              <span className="text-[17px] font-medium leading-none text-foreground">
                {map.currentCode}
              </span>
              <span className="absolute right-1.5 top-1.5 h-1 w-1 rounded-full bg-primary" />
            </div>
            <div className="absolute left-1/2 top-full flex -translate-x-1/2 flex-col items-center">
              <span className="h-7 w-px border-l border-dashed border-primary/60" />
              <span className="hud whitespace-nowrap text-[8px] tracking-[0.16em] text-primary">
                {map.currentLabel}
              </span>
            </div>
          </div>

          {map.nodes.map((node) => (
            <div key={node.id} className="contents">
              <span className="h-px min-w-3 flex-1 bg-line-strong" />
              <MapNode lines={node.lines} dot={node.dot} />
            </div>
          ))}
        </div>
      </div>
    </article>
  )
}

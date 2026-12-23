import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { cn } from '../../../lib/utils'
import type { KnowledgeMapData, KnowledgeStatus } from '../../../domain/dashboard'
import {
  getNodeConnections,
  knowledgeStatusLabels,
} from '../../../domain/dashboard'
import { CardHeader } from './CardHeader'
import { KnowledgeConstellation } from './KnowledgeConstellation'

type KnowledgeMapCardProps = {
  map: KnowledgeMapData
  /** API para disparar a animação one-shot de nova estrela ao dominar um nó. */
  newlyMasteredId?: string | null
}

const STATUS_TEXT: Record<KnowledgeStatus, string> = {
  mastered: 'text-primary',
  'in-progress': 'text-primary',
  available: 'text-foreground/85',
  locked: 'text-muted-strong',
}

function joinLabels(labels: string[]) {
  return labels.length > 0 ? labels.join(', ') : 'Nothing yet'
}

export function KnowledgeMapCard({
  map,
  newlyMasteredId = null,
}: KnowledgeMapCardProps) {
  const [selectedId, setSelectedId] = useState<string | null>(map.currentNodeId)

  const selectedNode = map.nodes.find((node) => node.id === selectedId) ?? null
  const connections = getNodeConnections(map, selectedId)

  return (
    <article
      className="card-surface motion-rise flex min-w-0 flex-col p-4 sm:p-5"
      style={{ animationDelay: '90ms' }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setSelectedId(null)
      }}
    >
      <CardHeader
        title="Knowledge Map"
        right={
          <Link
            to="/paths"
            aria-label="Explore knowledge map"
            className="hud flex items-center gap-1.5 text-[11.5px] font-semibold tracking-[0.08em] text-muted-strong transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0e0d]"
          >
            Explore
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <div className="chart-grid thin-scroll relative mt-4 overflow-x-auto rounded-[2px] border border-line/70 bg-[#080b0a] px-1.5 py-2">
        <div className="min-w-[410px]">
          <KnowledgeConstellation
            map={map}
            selectedId={selectedId}
            onSelect={setSelectedId}
            newlyMasteredId={newlyMasteredId}
          />
        </div>
      </div>

      <div
        className="mt-3.5 min-h-[112px] border-t border-line pt-4"
        aria-live="polite"
      >
        {selectedNode ? (
          <div key={selectedNode.id} className="motion-panel">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <span
                  className={cn(
                    'hud text-[11px] font-semibold tracking-[0.1em]',
                    STATUS_TEXT[selectedNode.status],
                  )}
                >
                  {knowledgeStatusLabels[selectedNode.status]}
                </span>
                <h3 className="mt-1.5 text-[19px] font-semibold leading-tight text-foreground">
                  {selectedNode.label}
                </h3>
              </div>

              <div className="shrink-0 text-right">
                <span className="text-[30px] font-semibold leading-none tracking-[-0.02em] text-foreground tabular-nums">
                  {selectedNode.mastery}%
                </span>
                <span className="hud mt-1.5 block text-[11px] font-medium text-muted-strong">
                  Mastery
                </span>
              </div>
            </div>

            <div className="mt-3 h-[3px] w-full bg-line">
              <div
                className="h-full bg-primary transition-[width] duration-500"
                style={{ width: `${selectedNode.mastery}%` }}
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-[12.5px] font-medium leading-snug text-foreground/95">
              <span>
                <span className="hud mr-2 text-[11px] font-semibold text-muted-strong">
                  Requires
                </span>
                {joinLabels(connections.prerequisites.map((node) => node.label))}
              </span>
              <span>
                <span className="hud mr-2 text-[11px] font-semibold text-muted-strong">
                  Unlocks
                </span>
                {joinLabels(connections.unlocks.map((node) => node.label))}
              </span>
            </div>
          </div>
        ) : (
          <p className="flex min-h-[76px] items-center text-[13px] leading-snug text-muted-strong">
            Select a star to inspect mastery and connections.
          </p>
        )}
      </div>

      {/* Alternativa textual para leitores de tela que não expõem SVG interativo. */}
      <div className="sr-only">
        <h3>Knowledge map details</h3>
        <ul>
          {map.nodes.map((node) => {
            const nodeConnections = getNodeConnections(map, node.id)
            const trail = map.trails.find((item) => item.id === node.trailId)
            return (
              <li key={node.id}>
                {node.label} ({trail?.label ?? 'Trail'}):{' '}
                {knowledgeStatusLabels[node.status]}, {node.mastery}% mastery.{' '}
                {node.summary} Requires{' '}
                {joinLabels(
                  nodeConnections.prerequisites.map((item) => item.label),
                )}
                . Unlocks{' '}
                {joinLabels(
                  nodeConnections.unlocks.map((item) => item.label),
                )}
                .
              </li>
            )
          })}
        </ul>
      </div>
    </article>
  )
}

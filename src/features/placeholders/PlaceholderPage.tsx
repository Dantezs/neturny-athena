import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

type PlaceholderPageProps = {
  title: string
  description: string
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="flex flex-col px-4 py-6 md:px-8 md:py-8">
      <div className="motion-rise card-surface max-w-xl p-5 md:p-6">
        <div className="flex items-center gap-2.5">
          <span className="h-[2px] w-5 bg-primary" />
          <span className="hud text-[11px] font-semibold tracking-[0.14em] text-foreground">
            Placeholder
          </span>
        </div>

        <h1 className="mt-4 text-[27px] font-semibold leading-tight text-foreground">
          {title}
        </h1>
        <p className="mt-2.5 text-[14px] leading-relaxed text-muted-strong">
          {description}
        </p>

        <div className="mt-5 border border-line bg-background/60 px-3.5 py-3">
          <span className="hud text-[11px] font-medium leading-relaxed text-muted-strong">
            Not implemented yet · This page is a navigation placeholder. No data is read or saved here.
          </span>
        </div>

        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 text-muted-strong transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0e0d]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hud text-[11.5px] font-semibold tracking-[0.12em]">Back to Overview</span>
        </Link>
      </div>
    </div>
  )
}

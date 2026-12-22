import { CurrentlyStudyingCard } from './components/CurrentlyStudyingCard'
import { HeroBanner } from './components/HeroBanner'
import { KnowledgeMapCard } from './components/KnowledgeMapCard'
import { NextInSequenceCard } from './components/NextInSequenceCard'
import { RecentActivityCard } from './components/RecentActivityCard'
import { WeeklyActivityCard } from './components/WeeklyActivityCard'

export function DashboardPage() {
  return (
    <div className="flex flex-col">
      <HeroBanner />

      <div className="flex flex-col gap-5 px-4 py-4 md:px-6 md:py-5">
        <div className="grid gap-x-3.5 gap-y-5 lg:grid-cols-[1.44fr_1fr]">
          <CurrentlyStudyingCard />
          <KnowledgeMapCard />
        </div>

        <div className="grid gap-x-3.5 gap-y-5 md:grid-cols-2 xl:grid-cols-[1.08fr_1.13fr_0.99fr]">
          <WeeklyActivityCard />
          <NextInSequenceCard />
          <RecentActivityCard />
        </div>
      </div>
    </div>
  )
}

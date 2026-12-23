import { ActiveProjectCard } from './components/ActiveProjectCard'
import { ConsistencyMapCard } from './components/ConsistencyMapCard'
import { CurrentlyStudyingCard } from './components/CurrentlyStudyingCard'
import { HeroBanner } from './components/HeroBanner'
import { KnowledgeMapCard } from './components/KnowledgeMapCard'
import { LogbookCard } from './components/LogbookCard'
import { NextInSequenceCard } from './components/NextInSequenceCard'
import { RecentActivityCard } from './components/RecentActivityCard'
import { useDashboardData } from './useDashboardData'

export function DashboardPage() {
  const { data, now, addLogEntry } = useDashboardData()

  return (
    <div className="flex flex-col">
      <HeroBanner data={data} now={now} />

      <div className="flex flex-col gap-5 px-4 py-5 md:gap-6 md:px-6 md:py-6">
        <div className="grid gap-x-4 gap-y-5 lg:grid-cols-[1.25fr_1fr]">
          <CurrentlyStudyingCard study={data.currentStudy} />
          <KnowledgeMapCard map={data.knowledgeMap} />
        </div>

        <div className="grid gap-x-4 gap-y-5 md:grid-cols-2">
          <ActiveProjectCard project={data.activeProject} />
          <LogbookCard entries={data.logbook} now={now} onAdd={addLogEntry} />
        </div>

        <div className="grid gap-x-4 gap-y-5 md:grid-cols-2 xl:grid-cols-[1.35fr_1fr_0.95fr]">
          <ConsistencyMapCard days={data.dailyActivity} goals={data.goals} now={now} />
          <NextInSequenceCard next={data.nextInSequence} />
          <RecentActivityCard activities={data.recentActivity} now={now} />
        </div>
      </div>
    </div>
  )
}

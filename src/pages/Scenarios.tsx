import { Link } from 'react-router'
import { Coffee, Briefcase, CheckCircle2, Clock } from 'lucide-react'
import { allScenarios } from '../data/scenarios'
import { useProgress } from '../lib/progress'

export default function Scenarios() {
  const { progress } = useProgress()
  const daily = allScenarios.filter((s) => s.category === 'daily')
  const work = allScenarios.filter((s) => s.category === 'work')

  const Group = ({ title, icon: Icon, list }: { title: string; icon: typeof Coffee; list: typeof allScenarios }) => (
    <section>
      <h2 className="flex items-center gap-2 text-base font-semibold">
        <Icon className="h-4 w-4 text-accent" />
        {title}
      </h2>
      <div className="mt-3 space-y-3">
        {list.map((s) => {
          const done = !!progress.scenarios[s.id]?.completedAt
          return (
            <Link
              key={s.id}
              to={`/scenarios/${s.id}`}
              className={`press block overflow-hidden rounded-2xl bg-card shadow-sm ${done ? 'opacity-70' : ''}`}
            >
              <div className="relative">
                <img src={`/scenes/${s.id}.jpg`} alt={s.titleCn} className="h-32 w-full object-cover" loading="lazy" />
                {done && (
                  <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-[hsl(var(--success))] px-2 py-1 text-[10px] font-semibold text-white">
                    <CheckCircle2 className="h-3 w-3" />
                    已拿下
                  </span>
                )}
                <span className="absolute left-3 top-3 rounded-full bg-black/45 px-2 py-0.5 text-[10px] text-white backdrop-blur">
                  {s.level === 1 ? '入门' : s.level === 2 ? '基础' : '进阶'}
                </span>
              </div>
              <div className="flex items-center gap-2 p-3.5">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{s.titleCn}</span>
                  <span className="block truncate font-en text-xs text-muted-foreground">{s.title}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  {s.minutes}分钟
                </span>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )

  return (
    <div className="mx-auto max-w-md px-4 pb-28 pt-6">
      <h1 className="text-2xl font-bold tracking-tight">情景剧场</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        走进画面，先听戏，再上台演。入戏 → 听戏 → 看图说词 → 轮到你了 → 复述。
      </p>
      <div className="mt-6 space-y-8">
        <Group title="日常生活" icon={Coffee} list={daily} />
        <Group title="职场沟通" icon={Briefcase} list={work} />
      </div>
    </div>
  )
}

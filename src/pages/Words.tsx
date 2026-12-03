import { Link } from 'react-router'
import {
  Hand,
  Utensils,
  Coffee,
  ShoppingBag,
  Bus,
  MapPin,
  Bed,
  Plane,
  HeartPulse,
  MessageCircle,
  Briefcase,
  Users,
  Kanban,
  Mail,
  ChevronRight,
} from 'lucide-react'
import { allGroups } from '../data/vocabulary'
import { useProgress } from '../lib/progress'
import { wordsOfGroup } from '../data/vocabulary'
import { wordStats } from '../lib/srs'

const iconMap: Record<string, typeof Hand> = {
  hand: Hand,
  utensils: Utensils,
  coffee: Coffee,
  'shopping-bag': ShoppingBag,
  bus: Bus,
  'map-pin': MapPin,
  bed: Bed,
  plane: Plane,
  'heart-pulse': HeartPulse,
  'message-circle': MessageCircle,
  briefcase: Briefcase,
  users: Users,
  kanban: Kanban,
  mail: Mail,
}

export default function Words() {
  const { progress } = useProgress()
  const stats = wordStats(progress)
  const daily = allGroups.filter((g) => g.category === 'daily')
  const work = allGroups.filter((g) => g.category === 'work')

  const GroupList = ({ title, list }: { title: string; list: typeof allGroups }) => (
    <section>
      <h2 className="text-base font-semibold">{title}</h2>
      <div className="mt-3 space-y-2.5">
        {list.map((g) => {
          const Icon = iconMap[g.icon] ?? Hand
          const words = wordsOfGroup(g.id)
          const learned = words.filter((w) => progress.words[w.id]).length
          const pct = Math.round((learned / words.length) * 100)
          return (
            <Link
              key={g.id}
              to={`/words/session?group=${g.id}`}
              className="press flex items-center gap-3 rounded-2xl bg-card p-4 shadow-sm"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  <span className="text-sm font-semibold">{g.nameCn}</span>
                  <span className="font-en text-xs text-muted-foreground">{g.name}</span>
                </span>
                <span className="mt-1.5 block h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                  <span
                    className="block h-full rounded-full bg-accent transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                {learned}/{words.length}
                <ChevronRight className="h-4 w-4" />
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )

  return (
    <div className="mx-auto max-w-md px-4 pb-28 pt-6">
      <h1 className="text-2xl font-bold tracking-tight">高频词闯关</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        480 个最常用单词，按场景分组。学过的词会按 1/3/7/15/30 天自动回来找你复习。
      </p>

      <div className="mt-5 grid grid-cols-3 gap-2.5">
        {[
          { label: '已掌握', value: stats.mastered, color: 'text-[hsl(var(--success))]' },
          { label: '复习中', value: stats.reviewing + stats.learning, color: 'text-accent' },
          { label: '未解锁', value: stats.total - stats.mastered - stats.reviewing - stats.learning, color: 'text-muted-foreground' },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl bg-card p-3 text-center shadow-sm">
            <p className={`font-en text-xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-[11px] text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 space-y-8">
        <GroupList title="日常生活" list={daily} />
        <GroupList title="职场沟通" list={work} />
      </div>
    </div>
  )
}

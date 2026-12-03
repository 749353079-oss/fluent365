import { Link } from 'react-router'
import { CheckCircle2, Lock, Sparkles } from 'lucide-react'
import { curriculum, phases } from '../data/curriculum'
import { useProgress, todayStr } from '../lib/progress'

// 52 周闯关地图
export default function Path() {
  const { progress } = useProgress()
  const dayIndex = Math.max(
    0,
    Math.round(
      (new Date(todayStr() + 'T00:00:00').getTime() - new Date(progress.startDate + 'T00:00:00').getTime()) / 86400000,
    ),
  )
  const currentWeek = Math.min(Math.floor(dayIndex / 7) + 1, 52)

  return (
    <div className="mx-auto max-w-md px-4 pb-28 pt-6">
      <h1 className="text-2xl font-bold tracking-tight">一年课表</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        52 周，四个阶段，从零基础到日常沟通。不用赶，每天跟上就行。
      </p>

      <div className="mt-6 space-y-8">
        {phases.map((phase) => {
          const weeks = curriculum.filter((w) => w.phase === phase.id)
          return (
            <section key={phase.id}>
              <div className="rounded-2xl bg-primary p-4 text-primary-foreground shadow-sm">
                <p className="text-sm font-bold">{phase.name}</p>
                <p className="mt-0.5 text-xs opacity-80">{phase.weeks}</p>
                <p className="mt-1.5 text-xs leading-relaxed opacity-90">{phase.desc}</p>
              </div>
              <div className="mt-3 space-y-2">
                {weeks.map((w) => {
                  const state = w.week < currentWeek ? 'done' : w.week === currentWeek ? 'current' : 'locked'
                  return (
                    <div
                      key={w.week}
                      className={`flex items-center gap-3 rounded-2xl p-3.5 ${
                        state === 'current'
                          ? 'bg-card shadow-md ring-2 ring-accent'
                          : state === 'done'
                            ? 'bg-card/70'
                            : 'bg-card/40'
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-en text-xs font-bold ${
                          state === 'done'
                            ? 'bg-[hsl(var(--success))] text-white'
                            : state === 'current'
                              ? 'bg-accent text-accent-foreground'
                              : 'bg-secondary text-muted-foreground'
                        }`}
                      >
                        {state === 'done' ? <CheckCircle2 className="h-4 w-4" /> : state === 'locked' ? <Lock className="h-3.5 w-3.5" /> : w.week}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block truncate text-sm font-semibold ${state === 'locked' ? 'text-muted-foreground' : ''}`}>
                          {w.themeCn}
                        </span>
                        {state !== 'locked' && (
                          <span className="block truncate text-xs text-muted-foreground">{w.focus}</span>
                        )}
                      </span>
                      {state === 'current' && (
                        <span className="flex shrink-0 items-center gap-1 rounded-full bg-accent/10 px-2 py-1 text-[10px] font-semibold text-accent">
                          <Sparkles className="h-3 w-3" />
                          本周
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>

      <p className="mt-8 text-center text-xs text-muted-foreground">
        <Link to="/" className="font-medium text-primary underline underline-offset-2">
          回到今日任务
        </Link>
      </p>
    </div>
  )
}

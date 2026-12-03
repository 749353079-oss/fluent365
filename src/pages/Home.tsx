import { Link } from 'react-router'
import { Flame, BookOpen, Layers, Mic, Quote, RotateCcw, ChevronRight, CheckCircle2 } from 'lucide-react'
import TaskRing from '../components/TaskRing'
import SpeakButton from '../components/SpeakButton'
import { useProgress, todayStr, type DayTasks } from '../lib/progress'
import { curriculum } from '../data/curriculum'
import { scenarioById } from '../data/scenarios'
import { dailyPhrases } from '../data/phrases'
import { dueWords, newWords } from '../lib/srs'
import { speak } from '../lib/speech'

function daysSince(start: string): number {
  const a = new Date(start + 'T00:00:00').getTime()
  const b = new Date(todayStr() + 'T00:00:00').getTime()
  return Math.max(0, Math.round((b - a) / 86400000))
}

export default function Home() {
  const { progress, todayTasks, completeTask } = useProgress()

  const dayIndex = daysSince(progress.startDate)
  const weekIndex = Math.min(Math.floor(dayIndex / 7), 51)
  const week = curriculum[weekIndex]
  const todayScenario =
    scenarioById(week.scenarioIds[dayIndex % week.scenarioIds.length]) ??
    scenarioById(week.scenarioIds[0])
  const phrase = dailyPhrases[dayIndex % dailyPhrases.length]
  const due = dueWords(progress)
  const fresh = newWords(progress, undefined, 15)

  const tasks: {
    key: keyof DayTasks
    label: string
    desc: string
    icon: typeof BookOpen
    to: string
    est: string
  }[] = [
    {
      key: 'scenarioDone',
      label: todayScenario ? `情景剧本 · ${todayScenario.titleCn}` : '情景剧本',
      desc: '听 → 跟读 → 角色扮演 → 复述',
      icon: BookOpen,
      to: todayScenario ? `/scenarios/${todayScenario.id}` : '/scenarios',
      est: '约 12 分钟',
    },
    {
      key: 'wordsDone',
      label: `单词闯关 · 15 个`,
      desc: '听发音、看画面感例句，答对才算过',
      icon: Layers,
      to: '/words/session',
      est: '约 10 分钟',
    },
    {
      key: 'shadowDone',
      label: '影子跟读 · 5 句',
      desc: '开口说，iPhone 帮你打分',
      icon: Mic,
      to: todayScenario ? `/scenarios/${todayScenario.id}?step=shadow` : '/scenarios',
      est: '约 8 分钟',
    },
    {
      key: 'reviewDone',
      label: `复习 · ${due.length} 个到期`,
      desc: due.length > 0 ? '清完今天到期的单词' : '今天没有到期单词，点进去看卡片也算',
      icon: RotateCcw,
      to: '/words/session?mode=review',
      est: '约 5 分钟',
    },
  ]

  const doneCount = tasks.filter((t) => todayTasks[t.key]).length + (todayTasks.phraseDone ? 1 : 0)
  const totalCount = tasks.length + 1

  return (
    <div className="mx-auto max-w-md px-4 pb-28 pt-6">
      <header className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            {week.phaseCn} · 第 {week.week} 周
          </p>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight">开口说，就现在</h1>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 shadow-sm">
          <Flame
            className={`h-4 w-4 ${progress.streak > 0 ? 'text-accent' : 'text-muted-foreground'}`}
            fill={progress.streak > 0 ? 'currentColor' : 'none'}
          />
          <span className="font-en text-sm font-bold">{progress.streak}</span>
          <span className="text-xs text-muted-foreground">天</span>
        </div>
      </header>

      {/* 主视觉 + 今日剧本入口 */}
      {todayScenario && (
        <Link to={`/scenarios/${todayScenario.id}`} className="press mt-5 block overflow-hidden rounded-3xl shadow-md">
          <div className="relative">
            <img src={`/scenes/${todayScenario.id}.jpg`} alt={todayScenario.titleCn} className="h-44 w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-4 pt-10">
              <p className="text-[11px] font-medium text-white/80">今日主场戏</p>
              <p className="font-en text-lg font-bold leading-snug text-white">{todayScenario.title}</p>
              <p className="text-sm text-white/85">{todayScenario.titleCn} · 点我开演</p>
            </div>
          </div>
        </Link>
      )}

      <div className="mt-5 flex items-center gap-5 rounded-2xl bg-card p-5 shadow-sm">
        <TaskRing done={doneCount} total={totalCount} />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-accent">本周主题</p>
          <p className="mt-1 font-en text-base font-semibold leading-snug">{week.theme}</p>
          <p className="text-sm font-medium">{week.themeCn}</p>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{week.focus}</p>
        </div>
      </div>

      {/* 每日一句 */}
      <div className="mt-4 rounded-2xl bg-primary p-5 text-primary-foreground shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-medium opacity-90">
            <Quote className="h-3.5 w-3.5" />
            每日一句 · {phrase.category === 'work' ? '职场' : '日常'}
          </div>
          <SpeakButton text={phrase.en} size="sm" className="[&_button]:bg-white/20 [&_button]:text-white" />
        </div>
        <p className="mt-3 font-en text-lg font-semibold leading-snug">{phrase.en}</p>
        <p className="mt-1 text-sm opacity-90">{phrase.cn}</p>
        <p className="mt-2.5 rounded-lg bg-white/10 px-3 py-2 text-xs leading-relaxed">{phrase.note}</p>
        <button
          type="button"
          onClick={() => {
            speak(phrase.en)
            completeTask('phraseDone')
          }}
          disabled={todayTasks.phraseDone}
          className="press mt-3 w-full rounded-xl bg-white/15 py-2.5 text-sm font-medium disabled:opacity-60"
        >
          {todayTasks.phraseDone ? '今天这句已拿下' : '听一遍，点我完成'}
        </button>
      </div>

      {/* AI 外教入口 */}
      <Link to="/tutor" className="press mt-4 flex items-center gap-4 overflow-hidden rounded-2xl bg-card p-4 shadow-sm">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-xl font-bold text-white">
          E
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">AI 外教 Emma · 随时陪你聊</span>
          <span className="mt-0.5 block truncate text-xs text-muted-foreground">
            学完剧本找她自由实战，说错了她用大白话帮你纠正
          </span>
        </span>
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
      </Link>

      <h2 className="mt-6 text-base font-semibold">今日 35 分钟</h2>
      <div className="mt-3 space-y-3">
        {tasks.map(({ key, label, desc, icon: Icon, to, est }) => {
          const done = todayTasks[key]
          return (
            <Link
              key={key}
              to={to}
              className={`press flex items-center gap-3 rounded-2xl bg-card p-4 shadow-sm ${done ? 'opacity-60' : ''}`}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{label}</span>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">{desc}</span>
              </span>
              <span className="flex shrink-0 flex-col items-end gap-1">
                {done ? (
                  <CheckCircle2 className="h-5 w-5 text-[hsl(var(--success))]" />
                ) : (
                  <>
                    <span className="text-[10px] text-muted-foreground">{est}</span>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </>
                )}
              </span>
            </Link>
          )
        })}
      </div>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        {fresh.length > 0 ? `还有 ${fresh.length} 个新词等着你` : '单词全部学过了，保持复习就好'}
      </p>
    </div>
  )
}

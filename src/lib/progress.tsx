// 进度存储：localStorage + React Context
// 存储内容：打卡 streak、XP、单词 SRS 状态、剧本完成度、每日任务完成记录
import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react'

export type WordStatus = 'new' | 'learning' | 'reviewing' | 'mastered'

export interface WordProgress {
  status: WordStatus
  dueDate: string // YYYY-MM-DD，间隔重复到期日
  seen: number
  correct: number
}

export interface DayTasks {
  scenarioDone: boolean
  wordsDone: boolean
  shadowDone: boolean
  phraseDone: boolean
  reviewDone: boolean
}

export interface Progress {
  xp: number
  streak: number
  lastActiveDate: string // YYYY-MM-DD
  startDate: string
  tasks: Record<string, DayTasks> // 按日期
  words: Record<string, WordProgressSafe>
  scenarios: Record<string, { stepsDone: string[]; completedAt?: string }>
}

type WordProgressSafe = WordProgress

const KEY = 'fluent365-progress-v1'

export function todayStr(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function defaultProgress(): Progress {
  const t = todayStr()
  return {
    xp: 0,
    streak: 0,
    lastActiveDate: '',
    startDate: t,
    tasks: {},
    words: {},
    scenarios: {},
  }
}

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultProgress()
    return { ...defaultProgress(), ...JSON.parse(raw) }
  } catch {
    return defaultProgress()
  }
}

export const emptyTasks: DayTasks = {
  scenarioDone: false,
  wordsDone: false,
  shadowDone: false,
  phraseDone: false,
  reviewDone: false,
}

// XP → 等级
export const levels = [
  { min: 0, name: 'Lv.1 初学者' },
  { min: 200, name: 'Lv.2 开口者' },
  { min: 600, name: 'Lv.3 敢聊者' },
  { min: 1200, name: 'Lv.4 对话者' },
  { min: 2500, name: 'Lv.5 流利者' },
  { min: 5000, name: 'Lv.6 自由表达者' },
]

export function levelOf(xp: number) {
  let cur = levels[0]
  for (const l of levels) if (xp >= l.min) cur = l
  return cur
}

// 进度导出 / 导入（用于备份，避免换机或清缓存丢失一年积累）
export const PROGRESS_KEY = KEY

export function exportProgress(): string {
  return localStorage.getItem(KEY) ?? JSON.stringify(defaultProgress())
}

export function importProgress(json: string): boolean {
  try {
    const data = JSON.parse(json)
    if (!data || typeof data !== 'object' || Array.isArray(data)) return false
    localStorage.setItem(KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}

interface ProgressCtx {
  progress: Progress
  todayTasks: DayTasks
  completeTask: (key: keyof DayTasks) => void
  addXp: (n: number) => void
  setWord: (id: string, wp: WordProgress) => void
  markScenarioStep: (id: string, step: string) => void
  completeScenario: (id: string) => void
  resetProgress: () => void
}

const Ctx = createContext<ProgressCtx | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(progress))
  }, [progress])

  const touchStreak = useCallback((p: Progress): Progress => {
    const t = todayStr()
    if (p.lastActiveDate === t) return p
    const yesterday = todayStr(new Date(Date.now() - 86400000))
    const streak = p.lastActiveDate === yesterday ? p.streak + 1 : 1
    return { ...p, lastActiveDate: t, streak }
  }, [])

  const addXp = useCallback(
    (n: number) => setProgress((p) => touchStreak({ ...p, xp: p.xp + n })),
    [touchStreak],
  )

  const completeTask = useCallback(
    (key: keyof DayTasks) => {
      setProgress((p) => {
        const t = todayStr()
        const tasks = { ...p.tasks }
        const cur = { ...emptyTasks, ...(tasks[t] ?? {}) }
        if (cur[key]) return p
        cur[key] = true
        tasks[t] = cur
        return touchStreak({ ...p, tasks, xp: p.xp + 20 })
      })
    },
    [touchStreak],
  )

  const setWord = useCallback((id: string, wp: WordProgress) => {
    setProgress((p) => ({ ...p, words: { ...p.words, [id]: wp } }))
  }, [])

  const markScenarioStep = useCallback(
    (id: string, step: string) => {
      setProgress((p) => {
        const cur = p.scenarios[id] ?? { stepsDone: [] }
        if (cur.stepsDone.includes(step)) return p
        return touchStreak({
          ...p,
          xp: p.xp + 5,
          scenarios: { ...p.scenarios, [id]: { ...cur, stepsDone: [...cur.stepsDone, step] } },
        })
      })
    },
    [touchStreak],
  )

  const completeScenario = useCallback(
    (id: string) => {
      setProgress((p) => {
        const cur = p.scenarios[id] ?? { stepsDone: [] }
        if (cur.completedAt) return p
        return touchStreak({
          ...p,
          xp: p.xp + 50,
          scenarios: { ...p.scenarios, [id]: { ...cur, completedAt: todayStr() } },
        })
      })
    },
    [touchStreak],
  )

  const todayTasks = { ...emptyTasks, ...(progress.tasks[todayStr()] ?? {}) }

  const resetProgress = useCallback(() => {
    localStorage.removeItem(KEY)
    setProgress(defaultProgress())
  }, [])

  return (
    <Ctx.Provider value={{ progress, todayTasks, completeTask, addXp, setWord, markScenarioStep, completeScenario, resetProgress }}>
      {children}
    </Ctx.Provider>
  )
}

export function useProgress(): ProgressCtx {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider')
  return ctx
}

// 简化间隔重复（类 SM-2）：新词 → 学习中 → 复习 → 掌握
// 复习间隔：1 / 3 / 7 / 15 / 30 天
import type { Word } from '../data/vocabulary'
import { allWords } from '../data/vocabulary'
import type { Progress, WordProgress } from './progress'

const INTERVALS = [1, 3, 7, 15, 30]

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T00:00:00')
  d.setDate(d.getDate() + days)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function todayLocal(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// 答对：阶段+1；答错：回到学习中
export function gradeWord(wp: WordProgress | undefined, correct: boolean): WordProgress {
  const today = todayLocal()
  if (!wp) {
    return {
      status: correct ? 'reviewing' : 'learning',
      dueDate: addDays(today, correct ? INTERVALS[0] : 0),
      seen: 1,
      correct: correct ? 1 : 0,
    }
  }
  const seen = wp.seen + 1
  if (!correct) {
    return { ...wp, status: 'learning', dueDate: today, seen, correct: wp.correct }
  }
  const correctCount = wp.correct + 1
  const stage = Math.min(correctCount - 1, INTERVALS.length - 1)
  const mastered = correctCount >= INTERVALS.length + 1
  return {
    status: mastered ? 'mastered' : 'reviewing',
    dueDate: addDays(today, INTERVALS[stage]),
    seen,
    correct: correctCount,
  }
}

// 今日待复习词
export function dueWords(progress: Progress): Word[] {
  const today = todayLocal()
  return allWords.filter((w) => {
    const wp = progress.words[w.id]
    if (!wp) return false
    return wp.status !== 'mastered' && wp.dueDate <= today
  })
}

// 从未学过的新词
export function newWords(progress: Progress, groupId?: string, limit = 15): Word[] {
  return allWords
    .filter((w) => (groupId ? w.groupId === groupId : true))
    .filter((w) => !progress.words[w.id])
    .slice(0, limit)
}

export function wordStats(progress: Progress) {
  let learning = 0
  let reviewing = 0
  let mastered = 0
  for (const id in progress.words) {
    const s = progress.words[id].status
    if (s === 'learning') learning++
    else if (s === 'reviewing') reviewing++
    else if (s === 'mastered') mastered++
  }
  return { learning, reviewing, mastered, total: allWords.length }
}

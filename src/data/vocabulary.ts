// 词汇总入口：合并 16 组共 512 词
import { wordGroups as g1, type Word, type WordGroup, type WordTuple } from './vocab-daily-1'
import { wordGroups2 as g2 } from './vocab-daily-2'
import { wordGroups3 as g3 } from './vocab-daily-3'
import { wordGroupsWork1 as w1 } from './vocab-work-1'
import { wordGroupsWork2 as w2 } from './vocab-work-2'

export type { Word, WordGroup, WordTuple }

export const allGroups: WordGroup[] = [...g1, ...g2, ...g3, ...w1, ...w2]

function toWord(groupId: string, t: WordTuple): Word {
  const [word, phonetic, pos, cn, ex, exCn] = t
  return { id: `${groupId}:${word}`, word, phonetic, pos, cn, ex, exCn, groupId }
}

export const allWords: Word[] = allGroups.flatMap((g) => g.words.map((t) => toWord(g.id, t)))

export function wordsOfGroup(groupId: string): Word[] {
  const g = allGroups.find((x) => x.id === groupId)
  return g ? g.words.map((t) => toWord(g.id, t)) : []
}

export const groupById = (id: string) => allGroups.find((g) => g.id === id)

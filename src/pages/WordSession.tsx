import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ArrowLeft, Check, X, PartyPopper, Eye } from 'lucide-react'
import { groupById, type Word } from '../data/vocabulary'
import { wordImages } from '../data/wordImages'
import { useProgress } from '../lib/progress'
import { dueWords, newWords, gradeWord } from '../lib/srs'
import { speak } from '../lib/speech'
import SpeakButton from '../components/SpeakButton'

// 单词闯关：图像优先。有图的词：看图听音 → 翻面看单词；没图的词：看词听音 → 翻面看意思
export default function WordSession() {
  const [params] = useSearchParams()
  const groupId = params.get('group')
  const mode = params.get('mode')
  const { progress, setWord, completeTask, addXp } = useProgress()

  const queue: Word[] = useMemo(() => {
    if (mode === 'review') return dueWords(progress)
    if (groupId) {
      const fresh = newWords(progress, groupId, 15)
      const due = dueWords(progress).filter((w) => w.groupId === groupId)
      return [...due, ...fresh].slice(0, 15)
    }
    const due = dueWords(progress).slice(0, 5)
    const fresh = newWords(progress, undefined, 15)
    return [...due, ...fresh].slice(0, 15)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [idx, setIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [showCn, setShowCn] = useState(false)
  const [finished, setFinished] = useState(false)

  const group = groupId ? groupById(groupId) : null
  const isReview = mode === 'review'

  const grade = (ok: boolean) => {
    const w = queue[idx]
    setWord(w.id, gradeWord(progress.words[w.id], ok))
    addXp(ok ? 3 : 1)
    if (idx >= queue.length - 1) {
      completeTask(isReview ? 'reviewDone' : 'wordsDone')
      if (!isReview && dueWords(progress).length === 0) completeTask('reviewDone')
      setFinished(true)
    } else {
      setIdx(idx + 1)
      setFlipped(false)
      setShowCn(false)
    }
  }

  if (queue.length === 0) {
    return (
      <Shell title={isReview ? '复习' : group?.nameCn ?? '单词'}>
        <div className="rounded-3xl bg-card p-8 text-center shadow-sm">
          <PartyPopper className="mx-auto h-10 w-10 text-accent" />
          <p className="mt-3 font-semibold">{isReview ? '今天没有到期单词' : '这一组全学完了'}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {isReview ? '去学几个新词吧，它们明天会回来找你。' : '去别的场景组看看。'}
          </p>
          {!isReview && (
            <button
              type="button"
              onClick={() => completeTask('reviewDone')}
              className="press mt-4 w-full rounded-xl bg-secondary py-3 text-sm font-medium"
            >
              顺便把「复习」任务勾掉
            </button>
          )}
          <Link to="/words" className="press mt-3 block w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground">
            返回单词
          </Link>
        </div>
      </Shell>
    )
  }

  if (finished) {
    return (
      <Shell title={isReview ? '复习' : group?.nameCn ?? '单词'}>
        <div className="rounded-3xl bg-card p-8 text-center shadow-sm">
          <PartyPopper className="mx-auto h-12 w-12 text-accent" />
          <p className="mt-4 text-xl font-bold">这组拿下！</p>
          <p className="mt-2 text-sm text-muted-foreground">不认识的词明天会回来找你，不用今天硬记。</p>
          <Link
            to="/"
            className="press mt-6 inline-block rounded-2xl bg-primary px-8 py-3.5 text-sm font-semibold text-primary-foreground"
          >
            回到今日任务
          </Link>
        </div>
      </Shell>
    )
  }

  const w = queue[idx]
  const img = wordImages[w.id]

  return (
    <Shell title={isReview ? '复习到期单词' : group ? group.nameCn : '今日 15 词'}>
      <p className="text-center text-xs text-muted-foreground">
        {idx + 1} / {queue.length}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-accent transition-all duration-300" style={{ width: `${((idx + 1) / queue.length) * 100}%` }} />
      </div>

      {/* 卡片 */}
      <button
        type="button"
        onClick={() => {
          if (!flipped) speak(w.word)
          setFlipped((f) => !f)
        }}
        className="press mt-6 block w-full rounded-3xl bg-card p-8 text-center shadow-sm"
      >
        {!flipped ? (
          <>
            {img ? (
              <>
                <img src={img} alt="" className="mx-auto h-40 w-40 object-contain" />
                <p className="mt-4 text-sm text-muted-foreground">这是什么？用英语说，然后点卡片对答案</p>
              </>
            ) : (
              <>
                <p className="font-en text-4xl font-extrabold tracking-tight">{w.word}</p>
                <p className="mt-2 font-en text-sm text-muted-foreground">{w.phonetic}</p>
                <p className="mt-6 text-xs text-muted-foreground">认识它吗？点卡片看答案</p>
              </>
            )}
          </>
        ) : (
          <>
            {img && <img src={img} alt="" className="mx-auto h-24 w-24 object-contain" />}
            <p className="mt-3 font-en text-2xl font-bold">{w.word}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {w.pos} {w.cn}
            </p>
            <div className="mt-4 rounded-xl bg-background px-4 py-3 text-left">
              <p className="font-en text-sm leading-snug">{w.ex}</p>
              {showCn ? (
                <p className="mt-1 text-xs text-muted-foreground">{w.exCn}</p>
              ) : (
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation()
                    setShowCn(true)
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && setShowCn(true)}
                  className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground"
                >
                  <Eye className="h-3 w-3" />
                  先自己猜猜，点我看中文
                </span>
              )}
            </div>
          </>
        )}
      </button>

      <div className="mt-4 flex justify-center">
        <SpeakButton text={flipped ? `${w.word}. ${w.ex}` : w.word} size="lg" />
      </div>

      {flipped && (
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => grade(false)}
            className="press flex items-center justify-center gap-2 rounded-2xl bg-card py-4 text-sm font-semibold text-destructive shadow-sm"
          >
            <X className="h-5 w-5" />
            没记住
          </button>
          <button
            type="button"
            onClick={() => grade(true)}
            className="press flex items-center justify-center gap-2 rounded-2xl bg-[hsl(var(--success))] py-4 text-sm font-semibold text-[hsl(var(--success-foreground))] shadow-sm"
          >
            <Check className="h-5 w-5" />
            认识了
          </button>
        </div>
      )}
    </Shell>
  )
}

function Shell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md px-4 pb-12 pt-4">
      <div className="flex items-center gap-3">
        <Link to="/words" aria-label="返回" className="press rounded-full bg-card p-2 shadow-sm">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <p className="truncate text-sm font-semibold">{title}</p>
      </div>
      <div className="mt-4">{children}</div>
    </div>
  )
}

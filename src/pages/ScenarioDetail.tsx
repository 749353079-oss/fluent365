import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Ear,
  Image as ImageIcon,
  Drama,
  MessageSquareText,
  Eye,
  Lightbulb,
  PartyPopper,
  Loader2,
  Mic,
  Volume2,
  Repeat,
  Square,
} from 'lucide-react'
import { scenarioById } from '../data/scenarios'
import { allWords } from '../data/vocabulary'
import { wordImages, scenarioObjects } from '../data/wordImages'
import { useProgress } from '../lib/progress'
import { speak, stopSpeak } from '../lib/speech'
import { canRecognize, listenOnce, scoreSpeech, startSpeech, type SpeechSession } from '../lib/recognize'
import SpeakButton from '../components/SpeakButton'

const steps = [
  { id: 'scene', name: '入戏', icon: MapPin },
  { id: 'listen', name: '听戏', icon: Ear },
  { id: 'objects', name: '看图说词', icon: ImageIcon },
  { id: 'roleplay', name: '轮到你了', icon: Drama },
  { id: 'retell', name: '复述', icon: MessageSquareText },
] as const

type StepId = (typeof steps)[number]['id']

const sceneImg = (id: string) => `scenes/${id}.jpg`

export default function ScenarioDetail() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const scenario = scenarioById(id ?? '')
  const { markScenarioStep, completeScenario, completeTask, addXp, progress } = useProgress()

  const initialStep: StepId = params.get('step') === 'shadow' ? 'roleplay' : 'scene'
  const [step, setStep] = useState<StepId>(initialStep)

  useEffect(() => () => stopSpeak(), [])

  if (!scenario) {
    return (
      <div className="mx-auto max-w-md px-4 pt-16 text-center">
        <p className="text-muted-foreground">剧本不存在</p>
        <Link to="/scenarios" className="mt-4 inline-block text-primary underline">
          返回剧本列表
        </Link>
      </div>
    )
  }

  const stepIdx = steps.findIndex((s) => s.id === step)
  const goStep = (next: StepId) => {
    stopSpeak()
    markScenarioStep(scenario.id, next)
    setStep(next)
    window.scrollTo({ top: 0 })
  }
  const next = () => {
    const n = steps[stepIdx + 1]
    if (n) goStep(n.id)
  }

  return (
    <div className="mx-auto max-w-md px-4 pb-32 pt-4">
      <div className="flex items-center gap-3">
        <Link to="/scenarios" aria-label="返回" className="press rounded-full bg-card p-2 shadow-sm">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{scenario.titleCn}</p>
          <p className="truncate font-en text-xs text-muted-foreground">{scenario.title}</p>
        </div>
      </div>

      <div className="mt-4 flex gap-1.5">
        {steps.map((s, i) => (
          <div
            key={s.id}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
              i <= stepIdx ? 'bg-accent' : 'bg-secondary'
            }`}
          />
        ))}
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
        {(() => {
          const Icon = steps[stepIdx].icon
          return <Icon className="h-3.5 w-3.5" />
        })()}
        第 {stepIdx + 1} 步 · {steps[stepIdx].name}
      </div>

      <div className="mt-5">
        {step === 'scene' && <SceneStep scenario={scenario} onNext={next} />}
        {step === 'listen' && <ListenStep key="listen" scenario={scenario} onNext={next} />}
        {step === 'objects' && <ObjectsStep key="objects" scenario={scenario} onNext={next} />}
        {step === 'roleplay' && (
          <RoleplayStep
            key="roleplay"
            scenario={scenario}
            onNext={next}
            onShadowDone={() => completeTask('shadowDone')}
            addXp={addXp}
          />
        )}
        {step === 'retell' && (
          <RetellStep
            key="retell"
            scenario={scenario}
            alreadyDone={!!progress.scenarios[scenario.id]?.completedAt}
            onComplete={() => {
              completeScenario(scenario.id)
              completeTask('scenarioDone')
            }}
          />
        )}
      </div>
    </div>
  )
}

/* ---------- 第 1 步：入戏 ---------- */
function SceneStep({ scenario, onNext }: { scenario: NonNullable<ReturnType<typeof scenarioById>>; onNext: () => void }) {
  return (
    <div>
      <div className="relative overflow-hidden rounded-3xl shadow-md">
        <img src={sceneImg(scenario.id)} alt={scenario.titleCn} className="aspect-[3/2] w-full object-cover" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5 pt-12">
          <p className="font-en text-xl font-bold text-white">{scenario.title}</p>
          <p className="text-sm text-white/85">{scenario.titleCn}</p>
        </div>
      </div>
      <p className="mt-4 rounded-2xl bg-card p-4 text-sm leading-relaxed shadow-sm">{scenario.desc}</p>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        接下来你会先听、再说，最后把这个场景演下来
      </p>
      <NextButton onClick={onNext} label="走进这个场景" />
    </div>
  )
}

/* ---------- 第 2 步：听戏（场景图 + 气泡逐句点亮） ---------- */
function ListenStep({ scenario, onNext }: { scenario: NonNullable<ReturnType<typeof scenarioById>>; onNext: () => void }) {
  const lines = scenario.lines
  const [lit, setLit] = useState(0) // 已点亮的气泡数
  const [cn, setCn] = useState<Record<number, boolean>>({})
  const [playing, setPlaying] = useState(false)
  const cancelRef = useRef(false)

  const playAll = () => {
    if (playing) {
      cancelRef.current = true
      stopSpeak()
      setPlaying(false)
      return
    }
    cancelRef.current = false
    setPlaying(true)
    let i = 0
    const playNext = () => {
      if (cancelRef.current || i >= lines.length) {
        setPlaying(false)
        return
      }
      setLit(i + 1)
      const fallback = window.setTimeout(() => {
        i++
        playNext()
      }, Math.min(8000, 1500 + lines[i].en.length * 110))
      speak(lines[i].en, {
        onEnd: () => {
          window.clearTimeout(fallback)
          i++
          setTimeout(playNext, 400)
        },
      })
    }
    playNext()
  }

  const isYou = (name: string) => name === 'You'

  return (
    <div>
      <div className="relative overflow-hidden rounded-3xl shadow-sm">
        <img src={sceneImg(scenario.id)} alt="" className="h-36 w-full object-cover" />
        <button
          type="button"
          onClick={playAll}
          className="press absolute inset-x-4 bottom-3 rounded-2xl bg-white/90 py-2.5 text-sm font-semibold text-primary backdrop-blur"
        >
          {playing ? '停止' : lit === 0 ? '播放整场对话' : '再听一遍'}
        </button>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        先听再看。气泡会随着声音逐句点亮；点「译」才出中文——先逼自己猜一猜。
      </p>
      <div className="mt-4 space-y-2.5">
        {lines.map((l, i) => {
          if (i >= lit)
            return (
              <div key={i} className={`flex ${isYou(l.name) ? 'justify-end' : 'justify-start'}`}>
                <div className="h-10 w-2/3 animate-pulse rounded-2xl bg-secondary/70" />
              </div>
            )
          return (
            <div key={i} className={`flex items-end gap-2 ${isYou(l.name) ? 'flex-row-reverse' : ''}`}>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${
                  isYou(l.name) ? 'bg-accent' : 'bg-primary'
                }`}
              >
                {l.name.slice(0, 1)}
              </span>
              <div
                className={`max-w-[75%] rounded-2xl px-3.5 py-2.5 shadow-sm ${
                  isYou(l.name) ? 'bg-accent/10' : 'bg-card'
                }`}
              >
                <button type="button" onClick={() => speak(l.en)} className="block text-left">
                  <span className="font-en text-[15px] font-medium leading-snug">{l.en}</span>
                </button>
                {cn[i] && <p className="mt-1 text-xs text-muted-foreground">{l.cn}</p>}
                <div className="mt-1 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCn((c) => ({ ...c, [i]: !c[i] }))}
                    className="press flex items-center gap-0.5 text-[10px] text-muted-foreground"
                  >
                    <Eye className="h-3 w-3" />
                    {cn[i] ? '收起' : '译'}
                  </button>
                  <button
                    type="button"
                    onClick={() => speak(l.en, { slow: true })}
                    className="press flex items-center gap-0.5 text-[10px] text-muted-foreground"
                  >
                    <Volume2 className="h-3 w-3" />
                    慢
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      {lit >= lines.length && (
        <div className="mt-4 rounded-2xl bg-secondary p-4">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-primary">
            <Lightbulb className="h-4 w-4" />
            这样说才地道
          </p>
          <p className="mt-1.5 text-sm leading-relaxed">{scenario.tip}</p>
        </div>
      )}
      {lit > 0 ? (
        <NextButton onClick={onNext} label={lit >= lines.length ? '去认识场景里的东西' : '听够了，下一步'} />
      ) : (
        <button type="button" onClick={onNext} className="press mx-auto mt-4 block text-xs text-muted-foreground underline underline-offset-2">
          暂时不听，跳过这一步
        </button>
      )}
    </div>
  )
}

/* ---------- 第 3 步：看图说词（无中文，直接绑定图像） ---------- */
function ObjectsStep({ scenario, onNext }: { scenario: NonNullable<ReturnType<typeof scenarioById>>; onNext: () => void }) {
  const ids = scenarioObjects[scenario.id] ?? []
  const items = ids
    .map((id) => ({ id, img: wordImages[id], word: allWords.find((w) => w.id === id) }))
    .filter((x) => x.img && x.word)
  const [seen, setSeen] = useState<Record<string, boolean>>({})

  if (items.length === 0) {
    return (
      <div>
        <p className="text-sm text-muted-foreground">这个场景没有图卡，直接进入角色扮演吧。</p>
        <NextButton onClick={onNext} label="轮到你了" />
      </div>
    )
  }

  return (
    <div>
      <p className="text-sm text-muted-foreground">
        这个场景里的东西，用英语叫什么？<strong>不看中文</strong>：看图 → 听发音 → 跟着说出来。
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {items.map(({ id, img, word }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              speak(word!.word)
              setSeen((s) => ({ ...s, [id]: true }))
            }}
            className="press rounded-3xl bg-card p-4 text-center shadow-sm"
          >
            <img src={img} alt={word!.word} className="mx-auto h-28 w-28 object-contain" />
            {seen[id] ? (
              <>
                <p className="mt-2 font-en text-lg font-bold">{word!.word}</p>
                <p className="font-en text-xs text-muted-foreground">{word!.phonetic}</p>
              </>
            ) : (
              <p className="mt-2 text-xs text-muted-foreground">点我，听它叫什么</p>
            )}
          </button>
        ))}
      </div>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        下次在真实场景里看到它们，脑子里直接蹦出英语——这就是目的
      </p>
      <NextButton onClick={onNext} label="记住了，该我上场了" />
    </div>
  )
}

/* ---------- 第 4 步：轮到你了（角色扮演，开口才能推进剧情） ---------- */
function RoleplayStep({
  scenario,
  onNext,
  onShadowDone,
  addXp,
}: {
  scenario: NonNullable<ReturnType<typeof scenarioById>>
  onNext: () => void
  onShadowDone: () => void
  addXp: (n: number) => void
}) {
  const lines = scenario.lines
  const [idx, setIdx] = useState(0) // 当前推进到第几句
  const [state, setState] = useState<'speaking-other' | 'your-turn' | 'listening' | 'scored'>('speaking-other')
  const [score, setScore] = useState<number | null>(null)
  const [heard, setHeard] = useState('')
  const [hint, setHint] = useState(false)
  const stt = useMemo(() => canRecognize(), [])
  const markedRef = useRef(false)
  const passedCount = useRef(0)

  const line = lines[Math.min(idx, lines.length - 1)]
  const isYourLine = line.name === 'You'
  const finishedAll = idx >= lines.length

  // 自动播放对方的台词
  useEffect(() => {
    if (finishedAll) return
    if (!isYourLine) {
      setState('speaking-other')
      const t = setTimeout(() => {
        speak(line.en, {
          onEnd: () => {
            setIdx((v) => v + 1)
          },
        })
        // 兜底
        setTimeout(() => setIdx((v) => (v <= idx ? idx + 1 : v)), Math.min(9000, 2000 + line.en.length * 110))
      }, 500)
      return () => clearTimeout(t)
    }
    setState('your-turn')
    setHint(false)
    setScore(null)
    setHeard('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, finishedAll])

  const trySay = async () => {
    setState('listening')
    const text = await listenOnce(9000)
    if (!text) {
      setState('scored')
      setScore(null)
      return
    }
    const s = scoreSpeech(line.en, text)
    setHeard(text)
    setScore(s)
    setState('scored')
    if (s >= 55) {
      addXp(s >= 80 ? 10 : 6)
      passedCount.current++
      if (passedCount.current >= 3 && !markedRef.current) {
        markedRef.current = true
        onShadowDone()
      }
    }
  }

  const advance = () => {
    setIdx((v) => v + 1)
    setHint(false)
    setScore(null)
    setHeard('')
  }

  if (finishedAll) {
    return (
      <div className="rounded-3xl bg-card p-8 text-center shadow-sm">
        <Drama className="mx-auto h-10 w-10 text-accent" />
        <p className="mt-3 text-lg font-bold">你演完了整场戏！</p>
        <p className="mt-1 text-sm text-muted-foreground">最后一步：不看英文，把整个场景复述出来。</p>
        <NextButton onClick={onNext} label="去复述" />
      </div>
    )
  }

  return (
    <div>
      <p className="text-sm text-muted-foreground">
        你是 <strong>You</strong>。对方说完，轮到你开口——说出来，剧情才继续。
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        进度 {Math.min(idx + 1, lines.length)}/{lines.length}
      </p>

      <div className="mt-4 overflow-hidden rounded-3xl shadow-sm">
        <img src={sceneImg(scenario.id)} alt="" className="h-28 w-full object-cover" />
      </div>

      {/* 当前对白 */}
      <div className="mt-4 rounded-3xl bg-card p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold text-white ${
              isYourLine ? 'bg-accent' : 'bg-primary'
            }`}
          >
            {line.name.slice(0, 1)}
          </span>
          <p className="text-xs font-semibold text-muted-foreground">
            {isYourLine ? '该你了' : line.name}
          </p>
        </div>

        {!isYourLine ? (
          <div className="mt-3 flex items-center gap-3">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            <p className="font-en text-lg font-medium leading-snug">{line.en}</p>
          </div>
        ) : (
          <>
            {hint || !stt ? (
              <p className="mt-3 font-en text-xl font-bold leading-snug">{line.en}</p>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">还记得这句该说什么吗？直接开口试试。</p>
            )}
            <p className="mt-1 text-xs text-muted-foreground">（{line.cn}）</p>

            <div className="mt-4 flex items-center gap-3">
              <SpeakButton text={line.en} size="md" />
              {!hint && stt && (
                <button type="button" onClick={() => setHint(true)} className="press text-xs text-muted-foreground underline underline-offset-2">
                  提示我
                </button>
              )}
            </div>

            {stt && state !== 'scored' && (
              <button
                type="button"
                onClick={trySay}
                disabled={state === 'listening'}
                className={`press mt-4 flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-base font-semibold shadow-sm ${
                  state === 'listening' ? 'bg-accent/80 text-white' : 'bg-accent text-accent-foreground'
                }`}
              >
                {state === 'listening' ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    正在听你说…
                  </>
                ) : (
                  <>
                    <Mic className="h-5 w-5" />
                    开口说这句
                  </>
                )}
              </button>
            )}

            {!stt && (
              <button
                type="button"
                onClick={advance}
                className="press mt-4 w-full rounded-2xl bg-accent py-4 text-base font-semibold text-accent-foreground shadow-sm"
              >
                我跟读完了，继续
              </button>
            )}

            {state === 'scored' && (
              <div className="mt-4 rounded-2xl bg-background p-4 text-center">
                {score !== null ? (
                  <>
                    <p
                      className={`font-en text-4xl font-extrabold ${
                        score >= 80 ? 'text-[hsl(var(--success))]' : score >= 55 ? 'text-accent' : 'text-destructive'
                      }`}
                    >
                      {score}
                    </p>
                    <p className="mt-1 text-sm font-medium">
                      {score >= 80 ? '漂亮！' : score >= 55 ? '过了！继续说下一句' : '差一点点，再试一次'}
                    </p>
                    {heard && <p className="mt-1.5 font-en text-xs text-muted-foreground">识别到：{heard}</p>}
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button type="button" onClick={trySay} className="press rounded-xl bg-secondary py-2.5 text-sm font-medium">
                        再说一次
                      </button>
                      <button
                        type="button"
                        onClick={advance}
                        className="press rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground"
                      >
                        {score >= 55 ? '继续剧情' : '跳过这句'}
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-sm">没听清，再试一次？</p>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button type="button" onClick={trySay} className="press rounded-xl bg-secondary py-2.5 text-sm font-medium">
                        再说一次
                      </button>
                      <button
                        type="button"
                        onClick={advance}
                        className="press rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground"
                      >
                        跳过这句
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

/* ---------- 第 5 步：复述 ---------- */
function RetellStep({
  scenario,
  alreadyDone,
  onComplete,
}: {
  scenario: NonNullable<ReturnType<typeof scenarioById>>
  alreadyDone: boolean
  onComplete: () => void
}) {
  const [showLines, setShowLines] = useState(false)
  const [showPatterns, setShowPatterns] = useState(false)
  const [done, setDone] = useState(alreadyDone)

  const stt = canRecognize()
  const youLines = scenario.lines.filter((l) => l.name === 'You').map((l) => l.en).join(' ')
  const [recording, setRecording] = useState(false)
  const [liveText, setLiveText] = useState('')
  const [retellText, setRetellText] = useState('')
  const [retellScore, setRetellScore] = useState<number | null>(null)
  const sessionRef = useRef<SpeechSession | null>(null)

  useEffect(() => () => sessionRef.current?.cancel(), [])

  const toggleRetellRecord = () => {
    if (recording) {
      sessionRef.current?.stop()
      return
    }
    setLiveText('')
    setRetellText('')
    setRetellScore(null)
    const session = startSpeech({
      onInterim: (t) => setLiveText(t),
      onEnd: (final) => {
        setRecording(false)
        sessionRef.current = null
        setLiveText('')
        if (final) {
          setRetellText(final)
          setRetellScore(scoreSpeech(youLines, final))
        }
      },
    })
    if (session) {
      sessionRef.current = session
      setRecording(true)
    }
  }

  if (done) {
    return (
      <div className="rounded-3xl bg-card p-8 text-center shadow-sm">
        <PartyPopper className="mx-auto h-12 w-12 text-accent" />
        <p className="mt-4 text-xl font-bold">这个场景归你了！</p>
        <p className="mt-2 text-sm text-muted-foreground">+50 XP 已入账。去「外教」找 Emma 用这场戏自由发挥一下？</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/tutor" className="press rounded-2xl bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground">
            找 Emma 实战
          </Link>
          <Link to="/" className="press rounded-2xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">
            回到今日
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="overflow-hidden rounded-3xl shadow-sm">
        <img src={sceneImg(scenario.id)} alt="" className="h-32 w-full object-cover" />
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        终极考验：回到这个画面里，只看中文提示，把整场戏用英语演出来。卡住了再偷看，不丢人。
      </p>
      <div className="mt-4 rounded-2xl bg-card p-5 shadow-sm">
        <p className="text-xs font-semibold text-muted-foreground">剧情提示</p>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed">
          {scenario.retell.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ol>
      </div>

      {stt && (
        <div className="mt-3 rounded-2xl bg-card p-4 shadow-sm">
          <p className="text-xs font-semibold text-muted-foreground">开口复述 · 录音会自动转文字并打分</p>
          <button
            type="button"
            onClick={toggleRetellRecord}
            className={`press mt-2 flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-base font-semibold shadow-sm ${
              recording ? 'animate-pulse bg-red-500 text-white' : 'bg-primary text-primary-foreground'
            }`}
          >
            {recording ? <Square className="h-4 w-4 fill-current" /> : <Mic className="h-5 w-5" />}
            {recording ? '正在听… 点我结束' : '开口复述整场戏'}
          </button>
          {recording && liveText && (
            <p className="mt-2 rounded-lg bg-background px-3 py-2 font-en text-sm leading-relaxed text-muted-foreground">
              {liveText}
            </p>
          )}
          {!recording && retellText && (
            <div className="mt-3 rounded-xl bg-background p-3">
              <p className="font-en text-sm leading-relaxed">{retellText}</p>
              {retellScore !== null && (
                <p className="mt-2 text-sm font-medium">
                  覆盖度{' '}
                  <span
                    className={`font-en text-xl font-extrabold ${
                      retellScore >= 60 ? 'text-[hsl(var(--success))]' : retellScore >= 30 ? 'text-accent' : 'text-destructive'
                    }`}
                  >
                    {retellScore}
                  </span>
                  <span className="text-muted-foreground"> / 100</span>
                </p>
              )}
              <p className="mt-1 text-xs text-muted-foreground">对照下面「偷看答案」，看看漏了哪句没说出来。</p>
            </div>
          )}
        </div>
      )}

      <button type="button" onClick={() => setShowPatterns((v) => !v)} className="press mt-3 w-full rounded-2xl bg-secondary py-3 text-sm font-medium">
        {showPatterns ? '收起句型锦囊' : '句型锦囊（复习核心句型）'}
      </button>
      {showPatterns && (
        <div className="mt-3 space-y-3">
          {scenario.patterns.map((p, i) => (
            <div key={i} className="rounded-2xl bg-card p-4 shadow-sm">
              <p className="font-en text-base font-bold text-primary">{p.pattern}</p>
              <p className="text-xs text-muted-foreground">{p.cn}</p>
              <p className="mt-1.5 rounded-lg bg-secondary px-3 py-2 text-xs leading-relaxed">{p.tip}</p>
              <div className="mt-2 space-y-1.5">
                {p.subs.map((s, j) => (
                  <div key={j} className="flex items-center justify-between gap-2 rounded-xl bg-background px-3 py-2">
                    <p className="min-w-0 font-en text-sm leading-snug">{s.en}</p>
                    <SpeakButton text={s.en} size="sm" withSlow={false} className="shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <button type="button" onClick={() => setShowLines((v) => !v)} className="press mt-3 w-full rounded-2xl bg-secondary py-3 text-sm font-medium">
        {showLines ? '收起答案' : '偷看答案'}
      </button>
      {showLines && (
        <div className="mt-3 space-y-2">
          {scenario.lines.map((l, i) => (
            <div key={i} className="flex items-start justify-between gap-3 rounded-xl bg-card p-3 shadow-sm">
              <p className="min-w-0 font-en text-sm leading-snug">
                <span className="font-semibold text-accent">{l.name}：</span>
                {l.en}
              </p>
              <SpeakButton text={l.en} size="sm" withSlow={false} className="shrink-0" />
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          onComplete()
          setDone(true)
        }}
        className="press mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-accent py-4 text-base font-semibold text-accent-foreground shadow-sm"
      >
        <Repeat className="h-5 w-5" />
        我能脱稿演下来了，完成！
      </button>
    </div>
  )
}

function NextButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="press mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground shadow-sm"
    >
      {label}
      <ArrowRight className="h-4 w-4" />
    </button>
  )
}

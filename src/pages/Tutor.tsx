import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, Send, Mic, KeyRound, Sparkles, Loader2, Volume2, Languages } from 'lucide-react'
import { getApiKey, setApiKey, chatWithTutor, tutorSystemPrompt, type ChatMsg } from '../lib/tutor'
import { speak, stopSpeak } from '../lib/speech'
import { canRecognize, startSpeech, type SpeechSession } from '../lib/recognize'
import { useProgress } from '../lib/progress'

interface Bubble {
  from: 'me' | 'emma'
  en: string
  tip?: string | null
  cn?: string | null
}

const sceneChoices = [
  { id: 'free', name: '自由聊天', en: 'Free Talk' },
  { id: 'coffee-order', name: '咖啡店店员', en: 'Barista' },
  { id: 'restaurant-dinner', name: '餐厅服务员', en: 'Server' },
  { id: 'airport-checkin', name: '机场值机员', en: 'Agent' },
  { id: 'water-cooler-chat', name: '同事闲聊', en: 'Colleague' },
  { id: 'first-day-intro', name: '新同事欢迎', en: 'Teammate' },
]

const CHAT_KEY = 'fluent365-tutor-chat'

function loadChat(): { scene: string; bubbles: Bubble[]; history: ChatMsg[] } {
  try {
    const raw = localStorage.getItem(CHAT_KEY)
    if (!raw) return { scene: 'free', bubbles: [], history: [] }
    const d = JSON.parse(raw)
    return {
      scene: typeof d.scene === 'string' ? d.scene : 'free',
      bubbles: Array.isArray(d.bubbles) ? d.bubbles : [],
      history: Array.isArray(d.history) ? d.history : [],
    }
  } catch {
    return { scene: 'free', bubbles: [], history: [] }
  }
}

export default function Tutor() {
  const { addXp } = useProgress()
  const [key, setKey] = useState(getApiKey())
  const [keyInput, setKeyInput] = useState('')
  const initialChat = useMemo(() => loadChat(), [])
  const [scene, setScene] = useState(initialChat.scene)
  const [bubbles, setBubbles] = useState<Bubble[]>(initialChat.bubbles)
  const [history, setHistory] = useState<ChatMsg[]>(initialChat.history)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [lang, setLang] = useState<'en' | 'zh'>('en')
  const [recording, setRecording] = useState(false)
  const [recSec, setRecSec] = useState(0)
  const [slideCancel, setSlideCancel] = useState(false)
  const [cnShown, setCnShown] = useState<Set<number>>(new Set())
  const [error, setError] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const sessionRef = useRef<SpeechSession | null>(null)
  const cancelRef = useRef(false)
  const stt = canRecognize()

  useEffect(() => () => { stopSpeak(); sessionRef.current?.cancel() }, [])
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [bubbles, busy])
  useEffect(() => {
    try {
      localStorage.setItem(CHAT_KEY, JSON.stringify({ scene, bubbles, history }))
    } catch {
      /* ignore */
    }
  }, [scene, bubbles, history])
  useEffect(() => {
    if (!recording) return
    const t = setInterval(() => setRecSec((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [recording])

  const startChat = async (sceneId: string) => {
    setScene(sceneId)
    setBubbles([])
    const sys: ChatMsg = { role: 'system', content: tutorSystemPrompt(sceneId) }
    setHistory([sys])
    setBusy(true)
    setError('')
    try {
      const first = await chatWithTutor([sys, { role: 'user', content: '(The learner just arrived. You start the conversation.)' }])
      setBubbles([{ from: 'emma', en: first.en, tip: first.tip, cn: first.cn }])
      setHistory([sys, { role: 'assistant', content: first.en }])
      speak(first.en)
    } catch (e) {
      setError(errText(e))
    } finally {
      setBusy(false)
    }
  }

  const send = async (text: string) => {
    const msg = text.trim()
    if (!msg || busy) return
    setInput('')
    setBubbles((b) => [...b, { from: 'me', en: msg }])
    const newHistory: ChatMsg[] = [...history, { role: 'user', content: msg }]
    setHistory(newHistory)
    setBusy(true)
    setError('')
    try {
      const reply = await chatWithTutor(newHistory)
      setBubbles((b) => [...b, { from: 'emma', en: reply.en, tip: reply.tip, cn: reply.cn }])
      setHistory([...newHistory, { role: 'assistant', content: reply.en }])
      speak(reply.en)
      addXp(5)
    } catch (e) {
      setError(errText(e))
    } finally {
      setBusy(false)
    }
  }

  const startHold = () => {
    if (busy) return
    cancelRef.current = false
    setSlideCancel(false)
    setRecSec(0)
    setError('')
    const session = startSpeech({
      lang: lang === 'zh' ? 'zh-CN' : 'en-US',
      onInterim: () => {},
      onEnd: (finalText) => {
        setRecording(false)
        sessionRef.current = null
        if (!cancelRef.current && finalText) send(finalText)
      },
    })
    if (session) {
      sessionRef.current = session
      setRecording(true)
    }
  }

  const releaseHold = () => {
    sessionRef.current?.stop()
  }

  const cancelHold = () => {
    cancelRef.current = true
    setRecording(false)
    sessionRef.current?.cancel()
  }

  const onMicPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    startHold()
  }

  const onMicPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!recording) return
    const rect = e.currentTarget.getBoundingClientRect()
    const off = e.clientY < rect.top - 50
    cancelRef.current = off
    setSlideCancel(off)
  }

  const onMicPointerUp = () => {
    if (cancelRef.current) cancelHold()
    else releaseHold()
  }

  const toggleCn = (i: number) =>
    setCnShown((prev) => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })

  const clearChat = () => {
    if (window.confirm('清空与 Emma 的对话记录？此操作不可撤销。')) {
      setBubbles([])
      setHistory([])
      try {
        localStorage.removeItem(CHAT_KEY)
      } catch {
        /* ignore */
      }
    }
  }

  // ---- 未配置 key 的设置页 ----
  if (!key) {
    return (
      <div className="mx-auto max-w-md px-4 pb-12 pt-4">
        <Header />
        <div className="mt-8 rounded-3xl bg-card p-6 shadow-sm">
          <KeyRound className="h-8 w-8 text-accent" />
          <h2 className="mt-3 text-lg font-bold">接入你的 AI 外教 Emma</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            把 DeepSeek 的 API Key 贴在下面，Emma 就能随时陪你练口语。Key 只存在你这台手机的本地存储里，不会上传给任何人。
          </p>
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-xs leading-relaxed text-muted-foreground">
            <li>打开 platform.deepseek.com 注册登录</li>
            <li>充值任意金额（几块钱够用一个月）</li>
            <li>在「API keys」创建一个 key 并复制</li>
          </ol>
          <input
            type="password"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="sk-..."
            className="mt-4 w-full rounded-xl border bg-background px-4 py-3 font-en text-sm outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            type="button"
            onClick={() => {
              if (keyInput.trim().length > 10) {
                setApiKey(keyInput)
                setKey(keyInput.trim())
              }
            }}
            className="press mt-3 w-full rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground"
          >
            保存并开工
          </button>
          <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
            安全提示：这个 key 以明文存在浏览器本地。自己用没问题；如果你以后想把应用分享给朋友用，告诉我，我给你升级成服务器代理方案。
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto flex h-dvh max-w-md flex-col px-4 pt-4">
      <Header
        right={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={clearChat}
              className="press rounded-full bg-card px-3 py-1.5 text-xs text-muted-foreground shadow-sm"
            >
              清空对话
            </button>
            <button
              type="button"
              onClick={() => {
                setApiKey('')
                setKey('')
              }}
              className="press rounded-full bg-card px-3 py-1.5 text-xs text-muted-foreground shadow-sm"
            >
              更换 Key
            </button>
          </div>
        }
      />

      {/* 场景选择 */}
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
        {sceneChoices.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => startChat(s.id)}
            className={`press shrink-0 rounded-full px-4 py-2 text-xs font-medium shadow-sm ${
              scene === s.id ? 'bg-primary text-primary-foreground' : 'bg-card text-foreground'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      {/* 聊天区 */}
      <div className="mt-3 flex-1 space-y-3 overflow-y-auto pb-3">
        {bubbles.length === 0 && !busy && (
          <div className="mt-16 text-center">
            <Sparkles className="mx-auto h-8 w-8 text-accent" />
            <p className="mt-3 text-sm font-medium">选一个场景，Emma 先开口</p>
            <p className="mt-1 text-xs text-muted-foreground">说错了也没关系，她会用大白话帮你纠正</p>
          </div>
        )}
        {bubbles.map((b, i) => (
          <div key={i} className={`flex ${b.from === 'me' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[82%] rounded-2xl px-4 py-3 shadow-sm ${
                b.from === 'me' ? 'bg-primary text-primary-foreground' : 'bg-card'
              }`}
            >
              {b.from === 'emma' && <p className="text-[10px] font-semibold text-accent">Emma</p>}
              <p className="font-en text-sm leading-relaxed">{b.en}</p>
              {b.from === 'emma' && (
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speak(b.en)}
                    className="press inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-foreground"
                  >
                    <Volume2 className="h-4 w-4" />
                    再听一遍
                  </button>
                  {b.cn && (
                    <button
                      type="button"
                      onClick={() => toggleCn(i)}
                      className={`press inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
                        cnShown.has(i) ? 'bg-primary text-primary-foreground' : 'bg-secondary text-foreground'
                      }`}
                    >
                      <Languages className="h-4 w-4" />
                      {cnShown.has(i) ? '收起译文' : '看中文'}
                    </button>
                  )}
                </div>
              )}
              {b.from === 'emma' && b.cn && cnShown.has(i) && (
                <p className="mt-2 rounded-lg bg-background px-3 py-2 text-sm leading-relaxed text-foreground">
                  {b.cn}
                </p>
              )}
              {b.tip && (
                <p className="mt-2 rounded-lg bg-secondary px-2.5 py-1.5 text-xs leading-relaxed text-foreground">
                  {b.tip}
                </p>
              )}
            </div>
          </div>
        ))}
        {busy && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2 rounded-2xl bg-card px-4 py-3 text-xs text-muted-foreground shadow-sm">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Emma 正在想…
            </div>
          </div>
        )}
        {error && <p className="text-center text-xs text-destructive">{error}</p>}
        <div ref={bottomRef} />
      </div>

      {/* 按住说话的录音浮层 */}
      {recording && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm">
          <div
            className={`flex h-24 w-24 items-center justify-center rounded-full transition-colors ${
              slideCancel ? 'bg-muted-foreground/70' : 'animate-pulse bg-red-500'
            }`}
          >
            <Mic className="h-10 w-10 text-white" />
          </div>
          <p className="mt-5 text-lg font-semibold text-white">
            {slideCancel ? '松开手指，取消发送' : '正在听你说…'}
          </p>
          <p className="mt-1 text-xs text-white/70">{slideCancel ? '上滑可取消' : '松开发送 · 上滑取消'}</p>
          <p className="mt-3 font-en text-2xl font-bold tabular-nums text-white">{recSec}s</p>
        </div>
      )}

      {/* 语言切换 */}
      <div className="flex items-center justify-between pb-1">
        <div className="flex rounded-full bg-secondary p-0.5">
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
              lang === 'en' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setLang('zh')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
              lang === 'zh' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'
            }`}
          >
            中文
          </button>
        </div>
        <span className="text-[11px] text-muted-foreground">
          {lang === 'zh' ? '听不懂就说中文，Emma 中英对照教你' : '卡住了就切到中文'}
        </span>
      </div>

      {/* 输入区 */}
      <div className="safe-bottom flex items-center gap-2 pb-4 pt-2">
        {stt && (
          <button
            type="button"
            onPointerDown={onMicPointerDown}
            onPointerMove={onMicPointerMove}
            onPointerUp={onMicPointerUp}
            onPointerCancel={cancelHold}
            disabled={busy}
            className="press flex h-12 w-12 shrink-0 touch-none select-none items-center justify-center rounded-full bg-card shadow-sm"
            aria-label="按住说话"
          >
            <Mic className="h-5 w-5" />
          </button>
        )}
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send(input)}
          placeholder={lang === 'zh' ? '用中文问 Emma…' : '用英语回一句，别怕错…'}
          className="h-12 min-w-0 flex-1 rounded-full border bg-card px-4 font-en text-sm shadow-sm outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          type="button"
          onClick={() => send(input)}
          disabled={busy || !input.trim()}
          className="press flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-sm disabled:opacity-50"
          aria-label="发送"
        >
          <Send className="h-5 w-5" />
        </button>
      </div>
    </div>
  )
}

function Header({ right }: { right?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <Link to="/" aria-label="返回" className="press rounded-full bg-card p-2 shadow-sm">
        <ArrowLeft className="h-5 w-5" />
      </Link>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">AI 外教 Emma</p>
        <p className="text-xs text-muted-foreground">美式口语陪练 · DeepSeek 驱动</p>
      </div>
      {right}
    </div>
  )
}

function errText(e: unknown): string {
  const m = e instanceof Error ? e.message : ''
  if (m === 'NO_KEY') return '还没有设置 API Key'
  if (m === 'BAD_KEY') return 'Key 不对，点右上角「更换 Key」检查一下'
  return '网络出了点问题，稍后再试一次'
}

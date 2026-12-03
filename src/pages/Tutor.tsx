import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, Send, Mic, KeyRound, Sparkles, Loader2, Volume2 } from 'lucide-react'
import { getApiKey, setApiKey, chatWithTutor, tutorSystemPrompt, type ChatMsg } from '../lib/tutor'
import { speak, stopSpeak } from '../lib/speech'
import { canRecognize, listenOnce } from '../lib/recognize'
import { useProgress } from '../lib/progress'

interface Bubble {
  from: 'me' | 'emma'
  en: string
  tip?: string | null
}

const sceneChoices = [
  { id: 'free', name: '自由聊天', en: 'Free Talk' },
  { id: 'coffee-order', name: '咖啡店店员', en: 'Barista' },
  { id: 'restaurant-dinner', name: '餐厅服务员', en: 'Server' },
  { id: 'airport-checkin', name: '机场值机员', en: 'Agent' },
  { id: 'water-cooler-chat', name: '同事闲聊', en: 'Colleague' },
  { id: 'first-day-intro', name: '新同事欢迎', en: 'Teammate' },
]

export default function Tutor() {
  const { addXp } = useProgress()
  const [key, setKey] = useState(getApiKey())
  const [keyInput, setKeyInput] = useState('')
  const [scene, setScene] = useState('free')
  const [bubbles, setBubbles] = useState<Bubble[]>([])
  const [history, setHistory] = useState<ChatMsg[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [listening, setListening] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const stt = canRecognize()

  useEffect(() => () => stopSpeak(), [])
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [bubbles, busy])

  const startChat = async (sceneId: string) => {
    setScene(sceneId)
    setBubbles([])
    const sys: ChatMsg = { role: 'system', content: tutorSystemPrompt(sceneId) }
    setHistory([sys])
    setBusy(true)
    setError('')
    try {
      const first = await chatWithTutor([sys, { role: 'user', content: '(The learner just arrived. You start the conversation.)' }])
      setBubbles([{ from: 'emma', en: first.en, tip: first.tip }])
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
      setBubbles((b) => [...b, { from: 'emma', en: reply.en, tip: reply.tip }])
      setHistory([...newHistory, { role: 'assistant', content: reply.en }])
      speak(reply.en)
      addXp(5)
    } catch (e) {
      setError(errText(e))
    } finally {
      setBusy(false)
    }
  }

  const talk = async () => {
    setListening(true)
    const text = await listenOnce(9000)
    setListening(false)
    if (text) send(text)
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
                <button
                  type="button"
                  onClick={() => speak(b.en)}
                  className="press mt-1.5 inline-flex items-center gap-1 text-[11px] text-muted-foreground"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  再听一遍
                </button>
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

      {/* 输入区 */}
      <div className="safe-bottom flex items-center gap-2 pb-4 pt-2">
        {stt && (
          <button
            type="button"
            onClick={talk}
            disabled={listening || busy}
            className={`press flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-sm ${
              listening ? 'bg-accent text-white' : 'bg-card'
            }`}
            aria-label="语音输入"
          >
            <Mic className="h-5 w-5" />
          </button>
        )}
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send(input)}
          placeholder={listening ? '正在听你说…' : '用英语回一句，别怕错…'}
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

// iPhone 语音识别封装（Web Speech API，iOS 17+ Safari 支持，用系统识别引擎）
// 不支持的设备优雅降级：返回 null，界面退回"自评模式"

type AnyRecognition = {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  continuous: boolean
  onresult: ((e: SpeechRecognitionEventLike) => void) | null
  onerror: ((e: { error?: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }> & { isFinal: boolean }>
}

function getRecognitionCtor(): (new () => AnyRecognition) | null {
  const w = window as unknown as Record<string, unknown>
  const Ctor = (w.SpeechRecognition ?? w.webkitSpeechRecognition) as (new () => AnyRecognition) | undefined
  return Ctor ?? null
}

export function canRecognize(): boolean {
  return getRecognitionCtor() !== null
}

// 识别一段英语，返回识别文本；失败/超时返回 null
export function listenOnce(timeoutMs = 8000): Promise<string | null> {
  const Ctor = getRecognitionCtor()
  if (!Ctor) return Promise.resolve(null)
  return new Promise((resolve) => {
    let done = false
    const rec = new Ctor()
    rec.lang = 'en-US'
    rec.interimResults = false
    rec.maxAlternatives = 1
    rec.continuous = false

    const finish = (v: string | null) => {
      if (done) return
      done = true
      clearTimeout(timer)
      try {
        rec.abort()
      } catch {
        /* ignore */
      }
      resolve(v)
    }

    rec.onresult = (e) => {
      const alt = e.results?.[0]?.[0]
      finish(alt?.transcript ?? null)
    }
    rec.onerror = () => finish(null)
    rec.onend = () => finish(null)
    const timer = setTimeout(() => {
      try {
        rec.stop()
      } catch {
        /* ignore */
      }
      finish(null)
    }, timeoutMs)

    try {
      rec.start()
    } catch {
      finish(null)
    }
  })
}

export interface SpeechSession {
  stop: () => void
  cancel: () => void
}

// 持续识别：支持实时 interim 结果 + 手动停止 + 静音自动结束
export function startSpeech(opts: {
  onInterim: (text: string) => void
  onEnd: (finalText: string) => void
  maxMs?: number
  lang?: string
}): SpeechSession | null {
  const Ctor = getRecognitionCtor()
  if (!Ctor) return null
  const rec = new Ctor()
  rec.lang = opts.lang ?? 'en-US'
  rec.interimResults = true
  rec.maxAlternatives = 1
  rec.continuous = false

  let finalText = ''
  let lastInterim = ''
  let ended = false
  let timer = 0
  const finish = () => {
    if (ended) return
    ended = true
    window.clearTimeout(timer)
    opts.onEnd((finalText || lastInterim).trim())
  }

  rec.onresult = (e) => {
    let interim = ''
    for (let i = 0; i < e.results.length; i++) {
      const r = e.results[i]
      const t = r[0]?.transcript ?? ''
      if (r.isFinal) finalText += t + ' '
      else interim += t
    }
    finalText = finalText.trim()
    lastInterim = interim.trim()
    opts.onInterim((finalText + ' ' + lastInterim).trim())
  }
  rec.onerror = () => finish()
  rec.onend = () => finish()

  timer = window.setTimeout(() => {
    try {
      rec.stop()
    } catch {
      /* ignore */
    }
  }, opts.maxMs ?? 20000)

  try {
    rec.start()
  } catch {
    finish()
    return null
  }
  return {
    stop: () => {
      try {
        rec.stop()
      } catch {
        /* ignore */
      }
    },
    cancel: () => {
      try {
        rec.abort()
      } catch {
        /* ignore */
      }
    },
  }
}

// 相似度打分：把识别文本和目标句子规范化后对比（0-100）
function normalize(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
}

export function scoreSpeech(target: string, heard: string): number {
  const a = normalize(target)
  const b = normalize(heard)
  if (a.length === 0) return 0
  if (b.length === 0) return 0
  const bSet = new Map<string, number>()
  for (const w of b) bSet.set(w, (bSet.get(w) ?? 0) + 1)
  let hit = 0
  for (const w of a) {
    const n = bSet.get(w) ?? 0
    if (n > 0) {
      hit++
      bSet.set(w, n - 1)
    }
  }
  // 命中率，词序差异轻微扣分
  const wordScore = hit / a.length
  const orderScore = lcs(a, b) / a.length
  return Math.round((wordScore * 0.6 + orderScore * 0.4) * 100)
}

function lcs(a: string[], b: string[]): number {
  const m = a.length
  const n = b.length
  if (m === 0 || n === 0) return 0
  const dp: number[] = new Array(n + 1).fill(0)
  for (let i = 1; i <= m; i++) {
    let prev = 0
    for (let j = 1; j <= n; j++) {
      const tmp = dp[j]
      dp[j] = a[i - 1] === b[j - 1] ? prev + 1 : Math.max(dp[j], dp[j - 1])
      prev = tmp
    }
  }
  return dp[n]
}

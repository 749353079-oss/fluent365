// 美音 TTS 封装：优先选美国英语语音，支持慢速跟读；用户可在设置里指定音色
const VOICE_PREF_KEY = 'fluent365-voice'

export function getSavedVoiceName(): string {
  return localStorage.getItem(VOICE_PREF_KEY) ?? ''
}

export function saveVoiceName(name: string): void {
  if (name) localStorage.setItem(VOICE_PREF_KEY, name)
  else localStorage.removeItem(VOICE_PREF_KEY)
  cachedVoice = null
}

export function listEnglishVoices(): SpeechSynthesisVoice[] {
  if (!window.speechSynthesis) return []
  const voices = window.speechSynthesis.getVoices()
  const us = voices.filter((v) => v.lang === 'en-US')
  return us.length > 0 ? us : voices.filter((v) => v.lang.startsWith('en'))
}

let cachedVoice: SpeechSynthesisVoice | null = null

function pickVoice(): SpeechSynthesisVoice | null {
  if (cachedVoice) return cachedVoice
  const voices = window.speechSynthesis?.getVoices?.() ?? []
  const saved = getSavedVoiceName()
  const prefer: ((v: SpeechSynthesisVoice) => boolean)[] = []
  if (saved) prefer.push((v) => v.name === saved)
  prefer.push(
    // 优先选 iOS 高级美音女声（需在设置里下载 Enhanced/Premium 版）
    (v) => v.lang === 'en-US' && /ava/i.test(v.name),
    (v) => v.lang === 'en-US' && /zoe|allison/i.test(v.name),
    (v) => v.lang === 'en-US' && /samantha/i.test(v.name), // iOS 默认美式女声
    (v) => v.lang === 'en-US' && /google us english/i.test(v.name),
    (v) => v.lang === 'en-US',
    (v) => v.lang.startsWith('en'),
  )
  for (const test of prefer) {
    const hit = voices.find(test)
    if (hit) {
      cachedVoice = hit
      return hit
    }
  }
  return null
}

// iOS Safari 需要用户交互后才能播放；voice 列表也可能异步加载
if (typeof window !== 'undefined' && window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoice = null
    pickVoice()
  }
}

// 预生成的真人语音（教材固定内容）；动态内容（AI 外教）回退到系统 TTS
import { audioMap } from '../data/audioMap'

let currentAudio: HTMLAudioElement | null = null

function playPreRecorded(text: string, opts: { slow?: boolean; onEnd?: () => void }): boolean {
  const path = audioMap[text.trim()]
  if (!path) return false
  stopSpeak()
  const base = import.meta.env.BASE_URL || '/'
  const src = path.startsWith('http') ? path : `${base}${path}`
  const audio = new Audio(src)
  audio.playbackRate = opts.slow ? 0.7 : 1
  if (opts.onEnd) audio.onended = opts.onEnd
  audio.onerror = () => {
    if (currentAudio !== audio) return
    currentAudio = null
    speakWithSystem(text, opts) // CDN 失效兜底：回退系统 TTS
  }
  currentAudio = audio
  audio.play().catch(() => {
    // 播放失败（极少见）时回退系统 TTS
    currentAudio = null
    speakWithSystem(text, opts)
  })
  return true
}

function speakWithSystem(text: string, opts: { slow?: boolean; onEnd?: () => void }): void {
  if (!window.speechSynthesis) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  const voice = pickVoice()
  if (voice) u.voice = voice
  u.lang = 'en-US'
  u.rate = opts.slow ? 0.65 : 0.95
  u.pitch = 1
  if (opts.onEnd) u.onend = opts.onEnd
  window.speechSynthesis.speak(u)
}

export function speak(text: string, opts: { slow?: boolean; onEnd?: () => void } = {}): void {
  if (playPreRecorded(text, opts)) return
  speakWithSystem(text, opts)
}

export function stopSpeak(): void {
  if (currentAudio) {
    currentAudio.pause()
    currentAudio.onended = null
    currentAudio = null
  }
  window.speechSynthesis?.cancel()
}

// 录音跟读：iOS Safari 14.3+ 支持 MediaRecorder
export function canRecord(): boolean {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined'
}

export class Recorder {
  private rec: MediaRecorder | null = null
  private chunks: Blob[] = []
  private stream: MediaStream | null = null

  async start(): Promise<boolean> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mime = MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4' : undefined
      this.rec = new MediaRecorder(this.stream, mime ? { mimeType: mime } : undefined)
      this.chunks = []
      this.rec.ondataavailable = (e) => {
        if (e.data.size > 0) this.chunks.push(e.data)
      }
      this.rec.start()
      return true
    } catch {
      return false
    }
  }

  stop(): Promise<Blob | null> {
    return new Promise((resolve) => {
      const rec = this.rec
      if (!rec || rec.state === 'inactive') {
        this.cleanup()
        resolve(null)
        return
      }
      rec.onstop = () => {
        const blob = new Blob(this.chunks, { type: rec.mimeType || 'audio/mp4' })
        this.cleanup()
        resolve(blob.size > 0 ? blob : null)
      }
      rec.stop()
    })
  }

  private cleanup() {
    this.stream?.getTracks().forEach((t) => t.stop())
    this.stream = null
    this.rec = null
  }
}

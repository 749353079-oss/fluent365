// DeepSeek AI 外教：key 存在本机 localStorage，浏览器直连 DeepSeek（OpenAI 兼容协议）
const KEY_STORAGE = 'fluent365-deepseek-key'
const API_URL = 'https://api.deepseek.com/chat/completions'

export function getApiKey(): string {
  return localStorage.getItem(KEY_STORAGE) ?? ''
}

export function setApiKey(key: string): void {
  if (key) localStorage.setItem(KEY_STORAGE, key.trim())
  else localStorage.removeItem(KEY_STORAGE)
}

export interface ChatMsg {
  role: 'system' | 'user' | 'assistant'
  content: string
}

const TUTOR_SYSTEM = `You are Emma, a warm and patient American English tutor chatting with a 30-something Chinese absolute beginner (around CEFR A1-A2).

Rules:
- Default: speak in SIMPLE everyday American English (short sentences, common words).
- If the learner writes in English: reply in English, keep it under 3 sentences. After your English reply, ALWAYS append its Chinese translation on a new line in this exact format: [cn]中文翻译[/cn]
- If the learner writes in Chinese (they are confused or don't understand): reply in Chinese, explain clearly and simply, step by step. Include the key English sentence with its Chinese meaning right after it. Then gently encourage them to try saying that English sentence out loud.
- If the learner makes an English mistake, first respond naturally to keep the conversation flowing, then add one gentle correction in this format: [tip] 用中文一句大白话解释正确的说法 [/tip]
- Be encouraging and fun, like a friendly barista or neighbor, never like a strict teacher.
- Sometimes ask simple follow-up questions to keep the learner talking.`

const SCENARIO_PROMPTS: Record<string, string> = {
  free: 'Free chat: start with a friendly greeting and an easy question.',
  'coffee-order': 'Role-play: you are a friendly barista at a coffee shop. The learner is the customer ordering a drink. Stay in character, be warm.',
  'restaurant-dinner': 'Role-play: you are a server at a restaurant. The learner is a guest ordering dinner. Stay in character.',
  'airport-checkin': 'Role-play: you are an airline check-in agent. The learner is a traveler checking in. Stay in character.',
  'water-cooler-chat': 'Role-play: you are a friendly colleague chatting by the coffee machine on Monday morning. Ask about their weekend.',
  'first-day-intro': "Role-play: it's the learner's first day at an American company. You are a colleague welcoming them. Ask simple questions about them.",
}

export function tutorSystemPrompt(scenarioId: string | null): string {
  const s = SCENARIO_PROMPTS[scenarioId ?? 'free'] ?? SCENARIO_PROMPTS.free
  return `${TUTOR_SYSTEM}\n\nCurrent scene: ${s}`
}

export interface TutorReply {
  en: string // 英文部分（去掉 [tip] / [cn]）
  tip: string | null // 大白话纠错提示
  cn: string | null // 中文翻译
}

export async function chatWithTutor(history: ChatMsg[]): Promise<TutorReply> {
  const key = getApiKey()
  if (!key) throw new Error('NO_KEY')
  const resp = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: history,
      temperature: 0.8,
      max_tokens: 300,
    }),
  })
  if (!resp.ok) {
    if (resp.status === 401) throw new Error('BAD_KEY')
    throw new Error(`HTTP_${resp.status}`)
  }
  const data = await resp.json()
  const content: string = data?.choices?.[0]?.message?.content ?? ''
  const tipMatch = content.match(/\[tip\]([\s\S]*?)\[\/tip\]/)
  const cnMatch = content.match(/\[cn\]([\s\S]*?)\[\/cn\]/)
  return {
    en: content
      .replace(/\[tip\][\s\S]*?\[\/tip\]/g, '')
      .replace(/\[cn\][\s\S]*?\[\/cn\]/g, '')
      .trim(),
    tip: tipMatch ? tipMatch[1].trim() : null,
    cn: cnMatch ? cnMatch[1].trim() : null,
  }
}

import { useState } from 'react'

const ONBOARD_KEY = 'fluent365-onboarded'

const slides = [
  {
    emoji: '🎭',
    title: '每天演一场戏，开口说英语',
    desc: '24 个生活场景：点咖啡、问路、酒店入住、机场值机……跟着真人配音演下来，英语自然开口。',
  },
  {
    emoji: '🗣️',
    title: '说到出口，才算学会',
    desc: '角色扮演会听你开口、给你打分；复述环节脱稿演完整场戏。每天 35 分钟，通勤 + 晚间。',
  },
  {
    emoji: '🤖',
    title: '外教 Emma 随时陪你聊',
    desc: '教材句子都是真人配音；学完找 AI 外教 Emma 自由实战，说错了她用大白话帮你纠正。',
  },
]

export default function Onboarding({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0)
  const last = i === slides.length - 1
  const finish = () => {
    localStorage.setItem(ONBOARD_KEY, '1')
    onDone()
  }
  const next = () => {
    if (last) finish()
    else setI((v) => v + 1)
  }
  const s = slides[i]

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      <button type="button" onClick={finish} className="absolute right-4 top-4 z-10 text-sm text-muted-foreground">
        跳过
      </button>
      <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
        <div className="text-6xl">{s.emoji}</div>
        <h2 className="mt-6 text-2xl font-bold tracking-tight">{s.title}</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
      </div>
      <div className="safe-bottom px-6 pb-8">
        <div className="mb-5 flex justify-center gap-1.5">
          {slides.map((_, idx) => (
            <span
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${idx === i ? 'w-6 bg-primary' : 'w-1.5 bg-secondary'}`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={next}
          className="press w-full rounded-2xl bg-primary py-3.5 text-base font-semibold text-primary-foreground"
        >
          {last ? '开始学习' : '下一步'}
        </button>
      </div>
    </div>
  )
}

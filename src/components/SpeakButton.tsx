import { useState } from 'react'
import { Volume2, Turtle } from 'lucide-react'
import { speak } from '../lib/speech'
import { cn } from '@/lib/utils'

// 美音播放按钮：点按正常语速，右侧乌龟按钮慢速
export default function SpeakButton({
  text,
  size = 'md',
  className,
  withSlow = true,
}: {
  text: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
  withSlow?: boolean
}) {
  const [speaking, setSpeaking] = useState(false)

  const play = (slow: boolean) => {
    setSpeaking(true)
    speak(text, { slow, onEnd: () => setSpeaking(false) })
    // 兜底：部分浏览器不触发 onend
    setTimeout(() => setSpeaking(false), Math.max(3000, text.length * 120))
  }

  const s = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10'
  const icon = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-6 w-6' : 'h-5 w-5'

  return (
    <span className={cn('inline-flex items-center gap-1', className)}>
      <button
        type="button"
        aria-label="播放发音"
        onClick={() => play(false)}
        className={cn(
          'press inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground',
          s,
          speaking && 'opacity-70',
        )}
      >
        <Volume2 className={icon} />
      </button>
      {withSlow && (
        <button
          type="button"
          aria-label="慢速播放"
          onClick={() => play(true)}
          className={cn(
            'press inline-flex items-center justify-center rounded-full bg-secondary text-secondary-foreground',
            size === 'lg' ? 'h-9 w-9' : 'h-8 w-8',
          )}
        >
          <Turtle className={size === 'lg' ? 'h-4 w-4' : 'h-3.5 w-3.5'} />
        </button>
      )}
    </span>
  )
}

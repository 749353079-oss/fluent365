// 今日任务圆环
export default function TaskRing({ done, total, size = 120 }: { done: number; total: number; size?: number }) {
  const stroke = 10
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const pct = total === 0 ? 0 : done / total
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-secondary" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          className="stroke-accent transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-en text-2xl font-bold text-foreground">
          {done}<span className="text-sm font-medium text-muted-foreground">/{total}</span>
        </span>
        <span className="text-xs text-muted-foreground">今日任务</span>
      </div>
    </div>
  )
}

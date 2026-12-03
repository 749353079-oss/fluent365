import { useRef, useState } from 'react'
import { Flame, Star, BookOpen, Layers, CalendarDays, Smartphone, AudioLines, Play, RotateCcw, Download, Upload } from 'lucide-react'
import { useProgress, levelOf, levels, todayStr, exportProgress, importProgress, type Progress } from '../lib/progress'
import { wordStats } from '../lib/srs'
import { listEnglishVoices, getSavedVoiceName, saveVoiceName, speak } from '../lib/speech'

const PREVIEW = 'Hi! Nice to meet you. Let\'s practice English together.'

function Heatmap({ progress }: { progress: Progress }) {
  const days = 84 // 最近 12 周
  const end = new Date()
  const start = new Date(end)
  start.setDate(start.getDate() - (days + end.getDay()))
  const total = days + end.getDay()
  const weeks: { ds: string; active: boolean; future: boolean }[][] = []
  let cur: { ds: string; active: boolean; future: boolean }[] = []
  for (let i = 0; i <= total; i++) {
    const d = new Date(start)
    d.setDate(d.getDate() + i)
    const ds = todayStr(d)
    const future = ds > todayStr()
    cur.push({ ds, active: !future && !!progress.tasks[ds], future })
    if (cur.length === 7) {
      weeks.push(cur)
      cur = []
    }
  }
  if (cur.length) weeks.push(cur)
  return (
    <div className="no-scrollbar flex gap-1 overflow-x-auto pb-1">
      {weeks.map((week, wi) => (
        <div key={wi} className="flex shrink-0 flex-col gap-1">
          {week.map((day, di) => (
            <div
              key={di}
              title={day.ds}
              className={`h-3 w-3 rounded-[3px] ${day.future ? 'bg-transparent' : day.active ? 'bg-accent' : 'bg-secondary'}`}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

export default function Me() {
  const { progress, resetProgress } = useProgress()
  const stats = wordStats(progress)
  const level = levelOf(progress.xp)
  const nextLevel = levels.find((l) => l.min > progress.xp)
  const completedScenarios = Object.values(progress.scenarios).filter((s) => s.completedAt).length
  const voices = listEnglishVoices()
  const [voice, setVoice] = useState(getSavedVoiceName())
  const totalDays = Math.max(
    1,
    Math.round(
      (new Date(todayStr() + 'T00:00:00').getTime() - new Date(progress.startDate + 'T00:00:00').getTime()) / 86400000,
    ) + 1,
  )
  const activeDays = Object.keys(progress.tasks).length
  const fileRef = useRef<HTMLInputElement>(null)

  const handleExport = () => {
    const blob = new Blob([exportProgress()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `fluent365-progress-${todayStr()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImportFile = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const ok = importProgress(String(reader.result ?? ''))
      if (ok) window.location.reload()
      else window.alert('导入失败：文件内容不是有效的进度备份。')
    }
    reader.readAsText(file)
  }

  return (
    <div className="mx-auto max-w-md px-4 pb-28 pt-6">
      <h1 className="text-2xl font-bold tracking-tight">我的进度</h1>

      {/* 等级卡 */}
      <div className="mt-5 rounded-2xl bg-primary p-5 text-primary-foreground shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs opacity-80">当前等级</p>
            <p className="mt-1 text-xl font-bold">{level.name}</p>
          </div>
          <div className="text-right">
            <p className="font-en text-3xl font-extrabold">{progress.xp}</p>
            <p className="text-xs opacity-80">XP</p>
          </div>
        </div>
        {nextLevel && (
          <div className="mt-4">
            <div className="h-2 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-white transition-all duration-500"
                style={{ width: `${Math.min(100, ((progress.xp - level.min) / (nextLevel.min - level.min)) * 100)}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs opacity-80">
              再得 {nextLevel.min - progress.xp} XP 升级「{nextLevel.name}」
            </p>
          </div>
        )}
      </div>

      {/* 统计 */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        {[
          { icon: Flame, label: '连续打卡', value: `${progress.streak} 天` },
          { icon: CalendarDays, label: '坚持率', value: `${Math.round((activeDays / totalDays) * 100)}%` },
          { icon: BookOpen, label: '拿下剧本', value: `${completedScenarios} / 24` },
          { icon: Layers, label: '掌握单词', value: `${stats.mastered} / ${stats.total}` },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-2xl bg-card p-4 shadow-sm">
            <Icon className="h-4 w-4 text-accent" />
            <p className="mt-2 font-en text-lg font-bold">{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* 打卡热力图 */}
      <div className="mt-4 rounded-2xl bg-card p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <CalendarDays className="h-4 w-4 text-primary" />
            最近打卡
          </p>
          <p className="text-xs text-muted-foreground">{activeDays} 个活跃日</p>
        </div>
        <div className="mt-3">
          <Heatmap progress={progress} />
        </div>
      </div>

      {/* 装到手机 */}
      <div className="mt-4 rounded-2xl bg-card p-5 shadow-sm">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Smartphone className="h-4 w-4 text-primary" />
          装到 iPhone 主屏幕
        </p>
        <ol className="mt-2.5 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-muted-foreground">
          <li>用 Safari 打开本页面</li>
          <li>点底部中间的「分享」按钮</li>
          <li>下滑选择「添加到主屏幕」</li>
          <li>图标出现在桌面，点开就是全屏 App</li>
        </ol>
      </div>

      {/* 音色选择 */}
      <div className="mt-4 rounded-2xl bg-card p-5 shadow-sm">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <AudioLines className="h-4 w-4 text-primary" />
          AI 外教音色
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
          教材里的剧本、单词、例句全部是提前录好的真人级配音，不受这里影响。
          这里选的音色只用于 AI 外教 Emma 的即兴回答。
          想要更自然的声音：设置 → 辅助功能 → 朗读内容 → 声音 →
          English，下载带「增强版/高级版」标记的，然后回到这里就能选到。
        </p>
        <div className="mt-3 space-y-2">
          {voices.map((v) => (
            <button
              key={v.name}
              type="button"
              onClick={() => {
                saveVoiceName(v.name)
                setVoice(v.name)
                speak(PREVIEW)
              }}
              className={`press flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left ${
                voice === v.name ? 'border-accent bg-accent/5' : 'bg-background'
              }`}
            >
              <Play className="h-4 w-4 shrink-0 text-accent" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-en text-sm font-medium">{v.name}</span>
                <span className="text-[11px] text-muted-foreground">{v.lang}</span>
              </span>
              {voice === v.name && <span className="text-xs font-semibold text-accent">使用中</span>}
            </button>
          ))}
          {voices.length === 0 && (
            <p className="text-xs text-muted-foreground">在 iPhone 上打开时会列出已下载的美音</p>
          )}
        </div>
      </div>

      {/* 学习方法 */}
      <div className="mt-4 rounded-2xl bg-card p-5 shadow-sm">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Star className="h-4 w-4 text-accent" />
          为什么这样设计
        </p>
        <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-muted-foreground">
          <li>· 高频词优先：先学覆盖日常场景的 480 个高频词</li>
          <li>· 间隔重复：单词按 1/3/7/15/30 天曲线回来复习</li>
          <li>· 整块记忆：句型当整块记，不抠语法术语</li>
          <li>· 复述输出：能脱稿说出来，才算真的学会</li>
          <li>· 每天 35 分钟：通勤 + 晚间，比周末突击有效</li>
        </ul>
      </div>

      {/* 数据备份 */}
      <div className="mt-4 rounded-2xl bg-card p-5 shadow-sm">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Download className="h-4 w-4 text-primary" />
          备份学习进度
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
          进度存在本机浏览器里，换手机或清缓存会丢。定期导出保存，需要时再导入即可恢复。
        </p>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="press flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary py-2.5 text-sm font-medium text-primary-foreground"
          >
            <Download className="h-4 w-4" />
            导出备份
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="press flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-medium"
          >
            <Upload className="h-4 w-4" />
            导入备份
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) handleImportFile(f)
            e.target.value = ''
          }}
        />
      </div>

      {/* 重置进度 */}
      <div className="mt-4 rounded-2xl bg-card p-5 shadow-sm">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <RotateCcw className="h-4 w-4 text-destructive" />
          重置学习进度
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
          清零 XP、打卡、单词和剧本记录，从第一天重新开始。此操作不可撤销。
        </p>
        <button
          type="button"
          onClick={() => {
            if (window.confirm('确定要重置吗？XP、打卡连胜、单词和剧本记录会全部清零，从头开始。')) {
              resetProgress()
              window.alert('已重置，从第一天重新出发！')
            }
          }}
          className="press mt-3 w-full rounded-xl border border-destructive/40 px-4 py-2.5 text-sm font-semibold text-destructive"
        >
          重置并从头开始
        </button>
      </div>

      <p className="mt-8 text-center text-xs text-muted-foreground">Fluent365 · 每天开口，一年后见</p>
    </div>
  )
}

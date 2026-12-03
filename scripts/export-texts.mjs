// 导出所有需要预生成语音的英文文本到 .tmp-audio/texts.json
import { build } from 'esbuild'
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const outdir = path.join(root, '.tmp-data')
mkdirSync(outdir, { recursive: true })

const entries = ['vocabulary.ts', 'scenarios.ts', 'phrases.ts']
await build({
  entryPoints: entries.map((e) => path.join(root, 'src/data', e)),
  bundle: true,
  format: 'esm',
  platform: 'node',
  outdir,
  logLevel: 'silent',
})

const vocab = await import(pathToFileURL(path.join(outdir, 'vocabulary.js')).href)
const scen = await import(pathToFileURL(path.join(outdir, 'scenarios.js')).href)
const phr = await import(pathToFileURL(path.join(outdir, 'phrases.js')).href)

const texts = new Set()
const add = (t) => {
  if (t && typeof t === 'string' && /[a-zA-Z]/.test(t)) texts.add(t.trim())
}

for (const s of scen.allScenarios) {
  for (const l of s.lines) add(l.en)
  for (const p of s.patterns) for (const sub of p.subs) add(sub.en)
}
for (const w of vocab.allWords) {
  add(w.word)
  add(w.ex)
}
for (const p of phr.dailyPhrases) add(p.en)

const list = [...texts]
const tmpAudio = path.join(root, '..', '.tmp-audio')
mkdirSync(tmpAudio, { recursive: true })
writeFileSync(path.join(tmpAudio, 'texts.json'), JSON.stringify(list, null, 0))
console.log('total unique texts:', list.length)
const words = vocab.allWords.length
console.log('words:', words, 'scenarios:', scen.allScenarios.length, 'phrases:', phr.dailyPhrases.length)

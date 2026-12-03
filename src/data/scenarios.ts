// 剧本总入口：12 日常 + 12 职场 = 24 个情景
import { dailyScenarios1 } from './scenarios-daily-1'
import { dailyScenarios2 } from './scenarios-daily-2'
import { workScenarios1 } from './scenarios-work-1'
import { workScenarios2 } from './scenarios-work-2'

export type { Scenario, ScenarioLine, Pattern } from './scenarios-daily-1'

export const allScenarios = [
  ...dailyScenarios1,
  ...dailyScenarios2,
  ...workScenarios1,
  ...workScenarios2,
]

export const scenarioById = (id: string) => allScenarios.find((s) => s.id === id)

import type { App } from 'vue'
import EnSurvey from './EnSurvey'

EnSurvey.install = (app: App) => {
  app.component(EnSurvey.name!, EnSurvey)
}

export * from './config'
export * from './props'
export { EnSurvey }
export default EnSurvey

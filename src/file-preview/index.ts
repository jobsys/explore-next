import type { App } from 'vue'
import EnFilePreview from './EnFilePreview'

EnFilePreview.install = (app: App) => {
  app.component(EnFilePreview.name!, EnFilePreview)
}

export * from './config'
export * from './props'
export * from './utils'
export { EnFilePreview }
export default EnFilePreview

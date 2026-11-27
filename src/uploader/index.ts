import type { App } from 'vue'
import EnUploader from './EnUploader'

EnUploader.install = (app: App) => {
  app.component(EnUploader.name!, EnUploader)
}

export * from './config'
export * from './props'
export { EnUploader }
export default EnUploader

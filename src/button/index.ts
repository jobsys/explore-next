import type { App } from 'vue'
import EnButton from './EnButton'

EnButton.install = (app: App) => {
  app.component(EnButton.name!, EnButton)
}

export * from './config'
export * from './props'
export { EnButton }
export default EnButton

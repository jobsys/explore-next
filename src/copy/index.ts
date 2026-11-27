import type { App } from 'vue'
import EnCopy from './EnCopy'

EnCopy.install = (app: App) => {
  app.component(EnCopy.name!, EnCopy)
}

export * from './config'
export * from './props'
export { EnCopy }
export default EnCopy

import type { App } from 'vue'
import EnSegmented from './EnSegmented'

EnSegmented.install = (app: App) => {
  app.component(EnSegmented.name!, EnSegmented)
}

export * from './config'
export * from './props'
export { EnSegmented }
export default EnSegmented

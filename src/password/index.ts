import type { App } from 'vue'
import EnPassword from './EnPassword'

EnPassword.install = (app: App) => {
  app.component(EnPassword.name!, EnPassword)
}

export * from './config'
export * from './props'
export { EnPassword }
export default EnPassword

import type { App } from 'vue'
import EnSearch from './EnSearch'

EnSearch.install = (app: App) => {
  app.component(EnSearch.name!, EnSearch)
}

export * from './config'
export * from './props'
export * from './types'
export { EnSearch }
export default EnSearch

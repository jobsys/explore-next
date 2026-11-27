import type { App } from 'vue'
import EnPagination from './EnPagination'

EnPagination.install = (app: App) => {
  app.component(EnPagination.name!, EnPagination)
}

export * from './config'
export * from './props'
export { EnPagination }
export default EnPagination

import type { App } from 'vue'
import EnProvider from './EnProvider'
import EnThemeProvider from './EnThemeProvider'

EnProvider.install = (app: App) => {
  app.component(EnProvider.name!, EnProvider)
}

EnThemeProvider.install = (app: App) => {
  app.component(EnThemeProvider.name!, EnThemeProvider)
}

export * from './config'
export * from './theme'
export * from './useTheme'
export { EnProvider, EnThemeProvider }
export default EnProvider

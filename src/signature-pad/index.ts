import type { App } from 'vue'
import EnSignaturePad from './EnSignaturePad'

EnSignaturePad.install = (app: App) => {
  app.component(EnSignaturePad.name!, EnSignaturePad)
}

export * from './config'
export * from './props'
export { EnSignaturePad }
export default EnSignaturePad

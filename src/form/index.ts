import type { App } from 'vue'
import EnForm from './EnForm'
import EnField from './EnField'
import EnSelect from './EnSelect'
import EnDate from './EnDate'
import EnDatetime from './EnDatetime'
import EnTime from './EnTime'
import EnSwitch from './EnSwitch'
import EnRadio from './EnRadio'
import EnCheckbox from './EnCheckbox'
import EnRate from './EnRate'
import EnSlider from './EnSlider'
import EnFieldUploader from './EnFieldUploader'
import EnCascader from './EnCascader'
import EnAddress from './EnAddress'
import EnComputedField from './EnComputedField'
import EnMatrixRadio from './EnMatrixRadio'
import EnMatrixScale from './EnMatrixScale'
import EnMatrixCheckbox from './EnMatrixCheckbox'

const formComponents = [
  EnForm,
  EnField,
  EnSelect,
  EnDate,
  EnDatetime,
  EnTime,
  EnSwitch,
  EnRadio,
  EnCheckbox,
  EnRate,
  EnSlider,
  EnFieldUploader,
  EnCascader,
  EnAddress,
  EnComputedField,
  EnMatrixRadio,
  EnMatrixScale,
  EnMatrixCheckbox,
]

formComponents.forEach((comp) => {
  ;(comp as any).install = (app: App) => {
    app.component(comp.name!, comp)
  }
})

export * from './config'
export * from './props'
export * from './types'
export * from './utils'
export * from './addressUtils'
export {
  EnForm,
  EnField,
  EnSelect,
  EnDate,
  EnDatetime,
  EnTime,
  EnSwitch,
  EnRadio,
  EnCheckbox,
  EnRate,
  EnSlider,
  EnFieldUploader,
  EnCascader,
  EnAddress,
  EnComputedField,
  EnMatrixRadio,
  EnMatrixScale,
  EnMatrixCheckbox,
}
export default EnForm

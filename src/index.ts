import type { App } from 'vue'
import { EnProvider, EnThemeProvider } from './provider'
import { EnButton } from './button'
import { EnUploader } from './uploader'
import {
  EnAddress,
  EnCascader,
  EnCheckbox,
  EnComputedField,
  EnDate,
  EnDatetime,
  EnField,
  EnFieldUploader,
  EnForm,
  EnRadio,
  EnRate,
  EnSelect,
  EnSlider,
  EnSwitch,
  EnTime,
  EnMatrixRadio,
  EnMatrixScale,
  EnMatrixCheckbox,
} from './form'
import { EnSearch } from './search'
import { EnPagination } from './pagination'
import { EnSignaturePad } from './signature-pad'
import { EnSurvey } from './survey'
import { EnFilePreview } from './file-preview'
import { EnCopy } from './copy'
import { EnPassword } from './password'
import { EnSegmented } from './segmented'
import { _configStatus, type StatusCodeMap } from './hooks'

export * from './provider'
export * from './button'
export * from './uploader'
export * from './form'
export * from './search'
export * from './pagination'
export * from './signature-pad'
export * from './survey'
export * from './file-preview'
export * from './copy'
export * from './password'
export * from './segmented'
export * from './hooks'
export * from './directives'

const components = [
  EnProvider,
  EnThemeProvider,
  EnButton,
  EnUploader,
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
  EnSearch,
  EnPagination,
  EnSignaturePad,
  EnSurvey,
  EnFilePreview,
  EnCopy,
  EnPassword,
  EnSegmented,
]

export interface ExploreNextConfigOptions {
  httpStatus?: Partial<StatusCodeMap>
}

export default {
  install(app: App) {
    components.forEach((component) => {
      if ((component as any).install) {
        app.use(component as any)
      }
    })
  },
  config({ httpStatus }: ExploreNextConfigOptions = {}) {
    if (httpStatus && Object.keys(httpStatus).length) {
      _configStatus(httpStatus)
    }
  },
}

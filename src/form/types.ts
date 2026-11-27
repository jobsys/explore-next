import type { VNodeChild } from 'vue'
import type { Variant } from '@varlet/ui'

export type EnFieldVariant = Variant | 'soft'

export interface EnOptionItem {
  text?: string | number
  label?: string | number
  value: string | number | boolean
  children?: EnOptionItem[]
  disabled?: boolean
  [key: string]: any
}

export type EnRuleValidator = (value: any) => boolean | string | Promise<boolean | string>

export interface EnRuleObject {
  required?: boolean
  pattern?: RegExp | string
  message?: string
  validator?: EnRuleValidator
  trigger?: string
}

export type EnFormRule = EnRuleValidator | EnRuleObject

export interface EnFormItemConfig {
  key: string
  title: string
  type?: string
  options?: EnOptionItem[] | string[] | number[] | ((form?: Record<string, any>) => any[])
  placeholder?: string
  help?: string | ((form?: Record<string, any>) => VNodeChild)
  helpMode?: 'tooltip' | 'inline' | 'bottom'
  append?: string | ((form?: Record<string, any>) => VNodeChild)
  rules?: EnFormRule[]
  isLink?: boolean
  readonly?: boolean
  required?: boolean | ((form: Record<string, any>) => boolean)
  disabled?: boolean | ((form: Record<string, any>) => boolean)
  hidden?: boolean | ((form: Record<string, any>) => boolean)
  match?: (form: Record<string, any>) => Partial<EnFormItemConfig> | null
  init?: (ctx: { submitForm: Record<string, any>; value: any; existingData: any }) => any
  beforeSubmit?: (ctx: { value: any; submitForm: Record<string, any> }) => any
  break?: boolean | string
  formula?: string
  fieldProps?: Record<string, any>
  exProps?: Record<string, any>
  defaultProps?: Record<string, any>
  defaultSlots?: Record<string, (...args: any[]) => VNodeChild>
  customRender?: (ctx: { submitForm: Record<string, any>; item: EnFormItemConfig }) => VNodeChild
  defaultValue?: any
}

export interface EnFormExposed {
  getFormStandalone: () => Record<string, any>
  getFormRealtime: () => Record<string, any>
  getField: (key: string) => any
  setForm: (fields: Record<string, any>) => void
  isDirty: () => boolean
  reset: (formData?: Record<string, any>) => void
  validate: () => Promise<boolean>
  submit: () => Promise<void>
}

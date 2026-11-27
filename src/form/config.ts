import type { FormProps } from '@varlet/ui'
import type { FormFormatOptions } from '../hooks/form'
import type { EnFieldVariant } from './types'

export const formNamespace = 'form'

export interface EnFormConfig {
  /** 表单项 label 宽度 */
  labelWidth: string | number
  /** 是否在 label 后添加冒号 */
  colon: boolean
  /** 是否使用卡片圆角风格 */
  inset: boolean
  /** 是否自动加载远程数据 */
  autoLoad: boolean | string[] | string
  /** 是否禁用表单 */
  disabled: boolean
  /** 是否只读 */
  readonly: boolean
  /** 提交按钮是否固定在底部 */
  fixed: boolean
  /** 提交按钮文字 */
  submitButtonText: string
  /** 取消按钮文字 */
  cancelButtonText: string
  /** 表单项变更后的数据回填模式：auto / init / Function */
  fillMode: 'auto' | 'init' | ((ctx: { submitForm: Record<string, any>; initForm: any }) => void)
  /** 是否显示取消/关闭按钮 */
  closable: boolean
  /** 提交前自动格式化配置 */
  format: FormFormatOptions
  /** 远程表单数据获取后的回调 */
  afterFetched: ((res: any) => any) | null
  /** 输入框默认风格：standard / outlined / filled / soft */
  fieldVariant: EnFieldVariant
  /** 字段 help 提示默认展示方式：tooltip / inline / bottom */
  helpMode: 'tooltip' | 'inline' | 'bottom'
  /** 透传给 Varlet Form 的原生属性 */
  formProps: Partial<FormProps>
}

export const formDefaults: EnFormConfig = {
  /** 表单项 label 宽度 */
  labelWidth: '6.2em',
  /** 是否在 label 后添加冒号 */
  colon: false,
  /** 是否使用卡片圆角风格 */
  inset: false,
  /** 是否自动加载远程数据 */
  autoLoad: true,
  /** 是否禁用表单 */
  disabled: false,
  /** 是否只读 */
  readonly: false,
  /** 提交按钮是否固定在底部 */
  fixed: false,
  /** 提交按钮文字 */
  submitButtonText: '保存',
  /** 取消按钮文字 */
  cancelButtonText: '取消',
  /** 表单项变更后的数据回填模式 */
  fillMode: 'auto',
  /** 是否显示取消/关闭按钮 */
  closable: false,
  /** 提交前自动格式化配置 */
  format: {},
  /** 远程表单数据获取后的回调 */
  afterFetched: null,
  /** 输入框默认风格 */
  fieldVariant: 'standard',
  /** 字段 help 提示默认展示方式 */
  helpMode: 'tooltip',
  /** 透传给 Varlet Form 的原生属性 */
  formProps: {},
}

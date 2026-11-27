import type { PropType } from 'vue'
import type { FormProps } from '@varlet/ui'
import type { EnFieldVariant, EnFormItemConfig } from './types'
import type { FormFormatOptions } from '../hooks/form'

export const enFormProps = {
  /** 表单标题 */
  title: { type: String, default: undefined },
  /** 表单项 label 宽度 */
  labelWidth: { type: [String, Number], default: undefined },
  /** 是否在 label 后添加冒号 */
  colon: { type: Boolean as PropType<boolean | undefined>, default: undefined },
  /** 是否使用卡片圆角风格 */
  inset: { type: Boolean as PropType<boolean | undefined>, default: undefined },
  /** 初始表单数据 */
  data: { type: [Object, String] as PropType<Record<string, any> | string>, default: '' },
  /** 是否自动加载远程数据 */
  autoLoad: {
    type: [Boolean, Array, String] as PropType<boolean | string[] | string | undefined>,
    default: undefined,
  },
  /** 获取表单数据的 URL */
  fetchUrl: { type: String, default: '' },
  /** 额外提交/请求参数 */
  extraData: { type: Object as PropType<Record<string, any>>, default: () => ({}) },
  /** 是否禁用表单 */
  disabled: { type: Boolean as PropType<boolean | undefined>, default: undefined },
  /** 是否只读 */
  readonly: { type: Boolean as PropType<boolean | undefined>, default: undefined },
  /** 提交按钮是否固定在底部 */
  fixed: { type: Boolean as PropType<boolean | undefined>, default: undefined },
  /** 提交数据 URL */
  submitUrl: { type: String, default: '' },
  /** 提交按钮文字 */
  submitButtonText: { type: String, default: undefined },
  /** 提交确认提示内容 */
  submitConfirmText: { type: String, default: '' },
  /** 是否禁用提交按钮 */
  submitDisabled: { type: Boolean, default: false },
  /** 表单项变更后的数据回填模式 */
  fillMode: {
    type: [String, Function] as PropType<'auto' | 'init' | ((ctx: any) => void) | undefined>,
    default: undefined,
  },
  /** 是否显示取消/关闭按钮 */
  closable: { type: Boolean as PropType<boolean | undefined>, default: undefined },
  /** 取消按钮文字 */
  cancelButtonText: { type: String, default: undefined },
  /** 点击取消时的回调 */
  close: { type: Function as PropType<() => void>, default: undefined },
  /** 分割线配置 */
  dividerProps: { type: Object as PropType<Record<string, any>>, default: () => ({}) },
  /** 本地草稿缓存 key */
  cacheable: { type: String, default: '' },
  /** 表单项 Schema 配置 */
  form: {
    type: [Array, Function] as PropType<EnFormItemConfig[] | (() => EnFormItemConfig[])>,
    default: () => [],
  },
  /** 提交前数据格式化配置 */
  format: {
    type: Object as PropType<FormFormatOptions>,
    default: undefined,
  },
  /** 远程表单数据获取后的回调 */
  afterFetched: {
    type: Function as PropType<(res: any) => any>,
    default: undefined,
  },
  /** 提交前拦截函数（返回 false 阻止提交，返回对象替换提交体） */
  beforeSubmit: {
    type: Function as PropType<
      (ctx: { formatForm: Record<string, any>; originalForm: Record<string, any> }) => any
    >,
    default: undefined,
  },
  /** 提交成功后的自定义回调 */
  afterSubmit: {
    type: Function as PropType<(res: any) => void>,
    default: undefined,
  },
  /** 输入框默认风格：standard / outlined / filled / soft */
  fieldVariant: {
    type: String as PropType<EnFieldVariant>,
    default: undefined,
  },
  /** 字段 help 提示默认展示方式：tooltip / inline / bottom */
  helpMode: {
    type: String as PropType<'tooltip' | 'inline' | 'bottom'>,
    default: undefined,
  },
  /** 透传给 Varlet Form 的原生属性 */
  formProps: {
    type: Object as PropType<Partial<FormProps>>,
    default: undefined,
  },
}

import type { PropType } from 'vue'
import type { UploaderProps } from '@varlet/ui'

export const enUploaderProps = {
  /** 绑定文件值（单文件时为对象，多文件时为数组） */
  modelValue: {
    type: [Object, Array] as PropType<Record<string, any> | Record<string, any>[]>,
    default: undefined,
  },
  /** 上传文件字段名 */
  name: {
    type: String,
    default: undefined,
  },
  /** 接受上传的文件类型 */
  accept: {
    type: String,
    default: undefined,
  },
  /** 上传请求头 */
  headers: {
    type: Object as PropType<Record<string, string>>,
    default: undefined,
  },
  /** 上传展示风格：picture / text */
  type: {
    type: String as PropType<'picture' | 'text'>,
    default: undefined,
  },
  /** 是否禁用 */
  disabled: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 是否只读 */
  readonly: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 单个文件大小上限（MB） */
  maxSize: {
    type: Number,
    default: undefined,
  },
  /** 上传文件数量上限 */
  maxNum: {
    type: Number,
    default: undefined,
  },
  /** 是否支持多选 */
  multiple: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 上传地址（优先级高于 EnProvider uploader.uploadUrl） */
  action: {
    type: String,
    default: undefined,
  },
  /** 上传后的数据处理回调 */
  afterUpload: {
    type: Function as PropType<(res: any) => Record<string, any>>,
    default: undefined,
  },
  /** 上传附带参数 */
  extraData: {
    type: Object as PropType<Record<string, any>>,
    default: () => ({}),
  },
  /** 文字模式下的上传按钮文案 */
  uploadText: {
    type: String,
    default: undefined,
  },
  /** 上传盘符标志 */
  disk: {
    type: String,
    default: undefined,
  },
  /** 自定义文件预览回调（优先级高于 EnProvider uploader.defaultPreview） */
  preview: {
    type: Function as PropType<(file: Record<string, any>) => void>,
    default: undefined,
  },
  /** 全局默认文件预览回调 */
  defaultPreview: {
    type: Function as PropType<((file: Record<string, any>) => void) | null>,
    default: undefined,
  },
  /** 透传给 Varlet Uploader 的原生属性 */
  uploaderProps: {
    type: Object as PropType<Partial<UploaderProps>>,
    default: undefined,
  },
}

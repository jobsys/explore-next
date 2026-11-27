import type { UploaderProps } from '@varlet/ui'

export const uploaderNamespace = 'uploader'

export interface DefaultFileItemKeys {
  id: string
  name: string
  url: string
  path: string
  thumbUrl: string
  [key: string]: string
}

export interface EnUploaderConfig {
  /** 默认上传地址 */
  uploadUrl: string
  /** 文件字段映射（标准名 -> 接口实际字段名） */
  defaultFileItem: DefaultFileItemKeys
  /** 上传文件字段名 */
  name: string
  /** 接受上传的文件类型 */
  accept: string
  /** 上传请求头 */
  headers: Record<string, string>
  /** 上传展示风格：picture / text */
  type: 'picture' | 'text'
  /** 是否禁用 */
  disabled: boolean
  /** 是否只读 */
  readonly: boolean
  /** 单个文件大小上限（MB） */
  maxSize: number
  /** 上传文件数量上限 */
  maxNum: number
  /** 是否支持多选 */
  multiple: boolean
  /** 上传盘符标志 */
  disk: string
  /** 文字模式下的上传按钮文案 */
  uploadText: string
  /** 全局默认文件预览回调（点击非图片附件时触发） */
  defaultPreview: ((file: Record<string, any>) => void) | null
  /** 透传给 Varlet Uploader 的原生属性 */
  uploaderProps: Partial<UploaderProps>
}

export const uploaderDefaults: EnUploaderConfig = {
  /** 默认上传地址 */
  uploadUrl: '',
  /** 文件字段映射 */
  defaultFileItem: {
    id: 'id',
    name: 'name',
    url: 'url',
    path: 'path',
    thumbUrl: 'thumbUrl',
  },
  /** 上传文件字段名 */
  name: 'file',
  /** 接受上传的文件类型 */
  accept: '',
  /** 上传请求头 */
  headers: {},
  /** 上传展示风格：picture / text */
  type: 'picture',
  /** 是否禁用 */
  disabled: false,
  /** 是否只读 */
  readonly: false,
  /** 单个文件大小上限（MB） */
  maxSize: 10,
  /** 上传文件数量上限 */
  maxNum: 1,
  /** 是否支持多选 */
  multiple: false,
  /** 上传盘符标志 */
  disk: '',
  /** 文字模式上传按钮文案 */
  uploadText: '上传',
  /** 全局默认文件预览回调 */
  defaultPreview: null,
  /** 透传给 Varlet Uploader 的原生属性 */
  uploaderProps: {},
}

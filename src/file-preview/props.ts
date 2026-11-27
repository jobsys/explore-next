import type { Component, PropType } from 'vue'
import type { PopupProps } from '@varlet/ui'

export const filePreviewProps = {
  /** 是否可见（v-model:open，对齐 PC 端 NewbieFilePreview） */
  open: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 是否可见（v-model:show，对齐 Varlet 习惯） */
  show: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 文件地址 */
  url: {
    type: String,
    default: '',
  },
  /** 文件名（URL 无扩展名时用于识别类型与标题展示） */
  name: {
    type: String,
    default: '',
  },
  /** 文件路径（优先用于提取扩展名） */
  path: {
    type: String,
    default: '',
  },
  /** 文件对象，未传 url / name / path 时从这里读取 */
  file: {
    type: Object as PropType<Record<string, any> | undefined>,
    default: undefined,
  },
  /** 是否正在准备文件地址 */
  loading: {
    type: Boolean,
    default: false,
  },
  /** 文档渲染器组件（例如 @file-viewer/vue3 的 FileViewer） */
  renderer: {
    type: [Object, Function] as PropType<Component | ((...args: any[]) => any) | null>,
    default: undefined,
  },
  /** 传给渲染器的配置 */
  options: {
    type: Object as PropType<Record<string, any>>,
    default: undefined,
  },
  /** 是否全屏展示 */
  fullscreen: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 顶栏是否显示下载/外链入口 */
  showDownload: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 加载中文案 */
  loadingText: {
    type: String,
    default: undefined,
  },
  /** 不支持预览提示文案 */
  unsupportedText: {
    type: String,
    default: undefined,
  },
  /** 渲染失败提示文案 */
  failedText: {
    type: String,
    default: undefined,
  },
  /** 下载按钮文案 */
  downloadText: {
    type: String,
    default: undefined,
  },
  /** 空状态提示文案 */
  emptyText: {
    type: String,
    default: undefined,
  },
  /** 透传给 Varlet Popup 的原生属性 */
  popupProps: {
    type: Object as PropType<Partial<PopupProps>>,
    default: undefined,
  },
}

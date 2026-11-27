import type { Component } from 'vue'
import type { PopupProps } from '@varlet/ui'

export const filePreviewNamespace = 'filePreview'

export interface EnFilePreviewConfig {
  /** 文档渲染器组件（推荐注入 @file-viewer/vue3 的 FileViewer） */
  renderer: Component | ((...args: any[]) => any) | null
  /** 透传给渲染器的配置（与移动端默认选项合并） */
  options: Record<string, any>
  /** 是否全屏展示预览弹层 */
  fullscreen: boolean
  /** 顶栏是否显示下载/外链入口 */
  showDownload: boolean
  /** 加载中文案 */
  loadingText: string
  /** 不支持预览提示文案 */
  unsupportedText: string
  /** 渲染失败提示文案 */
  failedText: string
  /** 下载按钮文案 */
  downloadText: string
  /** 空数据提示文案 */
  emptyText: string
  /** 透传给 Varlet Popup 的原生属性 */
  popupProps: Partial<PopupProps>
}

export const filePreviewDefaults: EnFilePreviewConfig = {
  /** 文档渲染器组件 */
  renderer: null,
  /** 透传给渲染器的配置 */
  options: {},
  /** 是否全屏展示预览弹层 */
  fullscreen: true,
  /** 顶栏是否显示下载入口 */
  showDownload: true,
  /** 加载中文案 */
  loadingText: '正在加载文档...',
  /** 不支持预览提示文案 */
  unsupportedText: '暂不支持预览该文件类型',
  /** 渲染失败提示文案 */
  failedText: '文档加载失败',
  /** 下载按钮文案 */
  downloadText: '下载文件',
  /** 空数据提示文案 */
  emptyText: '暂无预览内容',
  /** 透传给 Varlet Popup 的原生属性 */
  popupProps: {},
}

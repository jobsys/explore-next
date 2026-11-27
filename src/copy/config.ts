export const copyNamespace = 'copy'

export interface EnCopyConfig {
  /** 是否显示复制图标 */
  showIcon: boolean
  /** 复制成功提示文案 */
  successText: string
  /** 自定义复制方法 */
  copy: ((text: string) => void | Promise<void>) | null
}

export const copyDefaults: EnCopyConfig = {
  /** 是否显示复制图标 */
  showIcon: true,
  /** 复制成功提示文案 */
  successText: '复制成功',
  /** 自定义复制方法 */
  copy: null,
}

import type { SignatureProps } from '@varlet/ui'

export const signaturePadNamespace = 'signaturePad'

export interface EnSignaturePadConfig {
  /** 弹窗标题 */
  title: string
  /** 清除按钮文案 */
  clearText: string
  /** 保存按钮文案 */
  saveText: string
  /** 关闭按钮文案（只读模式） */
  closeText: string
  /** 未签名时点击保存的提示文案 */
  emptyText: string
  /** 未勾选协议时点击保存的提示文案 */
  agreementWarning: string
  /** 画布高度（px） */
  canvasHeight: number
  /** 画笔颜色 */
  penColor: string
  /** 画布背景色 */
  backgroundColor: string
  /** 透传给 Varlet Signature 的原生属性 */
  signatureProps: Partial<SignatureProps>
}

export const signaturePadDefaults: EnSignaturePadConfig = {
  /** 弹窗标题 */
  title: '请签名',
  /** 清除按钮文案 */
  clearText: '清除',
  /** 保存按钮文案 */
  saveText: '保存',
  /** 关闭按钮文案（只读模式） */
  closeText: '关闭',
  /** 未签名时点击保存的提示文案 */
  emptyText: '请先完成签名',
  /** 未勾选协议时点击保存的提示文案 */
  agreementWarning: '请先同意协议',
  /** 画布高度（px） */
  canvasHeight: 220,
  /** 画笔颜色 */
  penColor: '#1a1a1a',
  /** 画布背景色 */
  backgroundColor: 'rgba(255, 255, 255, 0)',
  /** 透传给 Varlet Signature 的原生属性 */
  signatureProps: {},
}

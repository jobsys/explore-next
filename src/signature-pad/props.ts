import type { PropType } from 'vue'
import type { SignatureProps } from '@varlet/ui'

export const signaturePadProps = {
  /** 是否显示签名弹窗（支持 v-model:show 或调用 open() 方法） */
  show: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 是否只读模式（仅预览 preset 签名） */
  readonly: {
    type: Boolean,
    default: false,
  },
  /** 签名确认协议文案，传入时需勾选后才允许保存 */
  agreement: {
    type: String,
    default: '',
  },
  /** 预设签名 DataURL */
  preset: {
    type: String,
    default: '',
  },
  /** 弹窗标题 */
  title: {
    type: String,
    default: undefined,
  },
  /** 清除按钮文案 */
  clearText: {
    type: String,
    default: undefined,
  },
  /** 保存按钮文案 */
  saveText: {
    type: String,
    default: undefined,
  },
  /** 只读模式下关闭按钮文案 */
  closeText: {
    type: String,
    default: undefined,
  },
  /** 空签名提示文案 */
  emptyText: {
    type: String,
    default: undefined,
  },
  /** 未勾选协议提示文案 */
  agreementWarning: {
    type: String,
    default: undefined,
  },
  /** 画布高度（px） */
  canvasHeight: {
    type: Number,
    default: undefined,
  },
  /** 画笔颜色 */
  penColor: {
    type: String,
    default: undefined,
  },
  /** 画布背景色 */
  backgroundColor: {
    type: String,
    default: undefined,
  },
  /** 透传给 Varlet Signature 的原生属性 */
  signatureProps: {
    type: Object as PropType<Partial<SignatureProps>>,
    default: undefined,
  },
}

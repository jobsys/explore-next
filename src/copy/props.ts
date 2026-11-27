import type { PropType, VNodeChild } from 'vue'

export const copyProps = {
  /** 待复制的文本内容（默认也作为展示文本） */
  text: {
    type: String,
    default: '',
  },
  /** 自定义渲染展示内容 */
  customRender: {
    type: Function as PropType<(text: string) => VNodeChild>,
    default: undefined,
  },
  /** 是否显示复制图标 */
  showIcon: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 复制成功提示文案 */
  successText: {
    type: String,
    default: undefined,
  },
  /** 自定义复制方法 */
  copy: {
    type: Function as PropType<((text: string) => void | Promise<void>) | null>,
    default: undefined,
  },
}

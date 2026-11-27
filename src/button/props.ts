import type { PropType, VNodeChild } from 'vue'
import type { ButtonProps } from '@varlet/ui'
import type { FetcherState } from '../hooks/network'

export const enButtonProps = {
  /** 按钮类型 */
  type: {
    type: String as PropType<ButtonProps['type']>,
    default: undefined,
  },
  /** 按钮尺寸 */
  size: {
    type: String as PropType<ButtonProps['size']>,
    default: undefined,
  },
  /** 是否禁用 */
  disabled: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 是否圆形按钮（图标按钮用，MD3 默认已为胶囊圆角） */
  round: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 是否块级按钮 */
  block: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 按钮文案 */
  text: {
    type: String,
    default: undefined,
  },
  /** 按钮图标节点 */
  icon: {
    type: Object as PropType<VNodeChild>,
    default: undefined,
  },
  /** 图标位置 */
  iconPosition: {
    type: String as PropType<'left' | 'right'>,
    default: undefined,
  },
  /** 请求状态控制器，自动绑定 loading 状态 */
  fetcher: {
    type: Object as PropType<FetcherState>,
    default: undefined,
  },
  /** 透传给 Varlet Button 的原生属性 */
  buttonProps: {
    type: Object as PropType<Partial<ButtonProps>>,
    default: undefined,
  },
}

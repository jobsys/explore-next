import type { ButtonProps } from '@varlet/ui'

export const buttonNamespace = 'button'

export interface EnButtonConfig {
  /** 按钮类型：default / primary / info / success / warning / danger */
  type: NonNullable<ButtonProps['type']>
  /** 按钮尺寸：normal / mini / small / large */
  size: NonNullable<ButtonProps['size']>
  /** 是否禁用 */
  disabled: boolean
  /** 是否圆形按钮（图标按钮用，MD3 默认已为胶囊圆角） */
  round: boolean
  /** 是否块级元素 */
  block: boolean
  /** 按钮文案（默认插槽为空时生效） */
  text: string
  /** 图标位置：left / right */
  iconPosition: 'left' | 'right'
  /** 透传给 Varlet Button 的原生属性 */
  buttonProps: Partial<ButtonProps>
}

export const buttonDefaults: EnButtonConfig = {
  /** 按钮类型：default / primary / info / success / warning / danger */
  type: 'default',
  /** 按钮尺寸：normal / mini / small / large */
  size: 'normal',
  /** 是否禁用 */
  disabled: false,
  /** 是否圆形按钮（图标按钮用，MD3 默认已为胶囊圆角） */
  round: false,
  /** 是否块级元素 */
  block: true,
  /** 按钮文案 */
  text: '',
  /** 图标位置：left / right */
  iconPosition: 'left',
  /** 透传给 Varlet Button 的原生属性 */
  buttonProps: {},
}

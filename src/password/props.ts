import type { PropType } from 'vue'
import type { Variant } from '@varlet/ui'
import type { PasswordStrengthRules } from './config'

export const passwordProps = {
  /** 绑定密码值 */
  modelValue: {
    type: String,
    default: '',
  },
  /** 是否禁用 */
  disabled: {
    type: Boolean,
    default: false,
  },
  /** 是否只读 */
  readonly: {
    type: Boolean,
    default: false,
  },
  /** 最小长度 */
  min: {
    type: Number,
    default: undefined,
  },
  /** 最大长度 */
  max: {
    type: Number,
    default: undefined,
  },
  /** 强度与字符组合策略 */
  strengthRules: {
    type: Object as PropType<PasswordStrengthRules>,
    default: undefined,
  },
  /** 占位提示文案 */
  placeholder: {
    type: String,
    default: undefined,
  },
  /** 输入框风格 */
  variant: {
    type: String as PropType<Variant>,
    default: undefined,
  },
  /** 是否允许一键清除 */
  clearable: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
}

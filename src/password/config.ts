import type { Variant } from '@varlet/ui'

export const passwordNamespace = 'password'

export type PasswordStrengthType = 'digit' | 'lower' | 'upper' | 'symbol'

export interface PasswordStrengthRules {
  min?: number
  max?: number
  require?: PasswordStrengthType[]
}

export interface EnPasswordConfig {
  /** 最小密码长度 */
  min: number
  /** 最大密码长度 */
  max: number
  /** 强度与字符组合策略（仅展示提示，不阻止输入） */
  strengthRules: PasswordStrengthRules
  /** 输入框占位提示 */
  placeholder: string
  /** VarInput 风格 */
  variant: Variant
  /** 是否显示清除图标 */
  clearable: boolean
}

export const passwordDefaults: EnPasswordConfig = {
  /** 最小密码长度 */
  min: 6,
  /** 最大密码长度 */
  max: 32,
  /** 强度与字符组合策略 */
  strengthRules: {
    require: ['digit', 'lower', 'upper', 'symbol'],
  },
  /** 输入框占位提示 */
  placeholder: '请输入密码',
  /** VarInput 风格 */
  variant: 'outlined',
  /** 是否显示清除图标 */
  clearable: true,
}

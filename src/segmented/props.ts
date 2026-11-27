import type { PropType, VNodeChild } from 'vue'
import type { EnSegmentedShape, EnSegmentedSize } from './config'

export type SegmentedValue = string | number

export interface EnSegmentedOption {
  /** 选项显示文本 */
  label: string
  /** 选项唯一值 */
  value: SegmentedValue
  /** 可选计数徽标 */
  badge?: number | string
  /** 可选图标节点 */
  icon?: VNodeChild
  /** 是否禁用当前选项 */
  disabled?: boolean
  [key: string]: any
}

export type EnSegmentedRawOption = SegmentedValue | EnSegmentedOption

export const enSegmentedProps = {
  /** 当前选中的值 */
  modelValue: {
    type: [String, Number] as PropType<SegmentedValue>,
    default: undefined,
  },
  /** 分段选项列表 */
  options: {
    type: Array as PropType<EnSegmentedRawOption[]>,
    default: () => [],
  },
  /** 分段尺寸 */
  size: {
    type: String as PropType<EnSegmentedSize>,
    default: undefined,
  },
  /** 外观形状 */
  shape: {
    type: String as PropType<EnSegmentedShape>,
    default: undefined,
  },
  /** 是否撑满父容器宽度 */
  block: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 是否禁用整个分段器 */
  disabled: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 是否开启水波纹交互反馈 */
  ripple: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
}

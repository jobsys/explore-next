export const segmentedNamespace = 'segmented'

export type EnSegmentedSize = 'small' | 'normal' | 'large'
export type EnSegmentedShape = 'round' | 'default'

export interface EnSegmentedConfig {
  /** 分段尺寸：small / normal / large */
  size: EnSegmentedSize
  /** 外观形状：round（胶囊）/ default（圆角矩形） */
  shape: EnSegmentedShape
  /** 是否撑满父容器宽度 */
  block: boolean
  /** 是否全局禁用 */
  disabled: boolean
  /** 是否开启水波纹交互反馈 */
  ripple: boolean
}

export const segmentedDefaults: EnSegmentedConfig = {
  /** 分段尺寸：small / normal / large */
  size: 'normal',
  /** 外观形状：round（胶囊）/ default（圆角矩形） */
  shape: 'round',
  /** 是否撑满父容器宽度 */
  block: false,
  /** 是否全局禁用 */
  disabled: false,
  /** 是否开启水波纹交互反馈 */
  ripple: false,
}

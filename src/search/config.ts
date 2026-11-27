import type { SearchItemConfig, SearchOutputMode } from './types'

export const searchNamespace = 'search'

export type SearchValueFormatterMap = Record<
  string,
  (value: any, item?: SearchItemConfig) => any
>

export interface EnSearchConfig {
  /** 输出协议模式：newbie / compact / flat */
  outputMode: SearchOutputMode
  /** 是否全局禁用搜索条件切换 */
  disableConditions: boolean
  /** 是否在条件变化时自动触发搜索 */
  autoQuery: boolean
  /** 顶部快捷搜索输入框占位提示 */
  placeholder: string
  /** 搜索按钮文案 */
  searchText: string
  /** 重置按钮文案 */
  resetText: string
  /** 筛选按钮文案 */
  filterText: string
  /** 排序按钮文案 */
  sortText: string
  /** 按字段类型映射的查询值格式化函数 */
  valueFormatter: SearchValueFormatterMap | null
}

export const searchDefaults: EnSearchConfig = {
  /** 输出协议模式：newbie / compact / flat */
  outputMode: 'newbie',
  /** 是否全局禁用搜索条件切换 */
  disableConditions: false,
  /** 是否在条件变化时自动触发搜索 */
  autoQuery: false,
  /** 顶部快捷搜索输入框占位提示 */
  placeholder: '请输入关键词搜索',
  /** 搜索按钮文案 */
  searchText: '搜索',
  /** 重置按钮文案 */
  resetText: '重置',
  /** 筛选按钮文案 */
  filterText: '筛选',
  /** 排序按钮文案 */
  sortText: '排序',
  /** 按字段类型映射的查询值格式化函数 */
  valueFormatter: null,
}

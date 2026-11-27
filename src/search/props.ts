import type { PropType } from 'vue'
import type { SearchValueFormatterMap } from './config'
import type {
  SearchItemConfig,
  SearchOutputMode,
  SearchPersistenceConfig,
  SortColumnConfig,
  StatusFilterConfig,
} from './types'

export const searchProps = {
  /** 搜索项配置列表或返回配置列表的函数 */
  filterableColumns: {
    type: [Array, Function] as PropType<SearchItemConfig[] | (() => SearchItemConfig[])>,
    default: () => [],
  },
  /** 可排序字段配置列表或返回配置列表的函数 */
  sortableColumns: {
    type: [Array, Function] as PropType<SortColumnConfig[] | (() => SortColumnConfig[])>,
    default: () => [],
  },
  /** 状态分段筛选配置 */
  statusFilter: {
    type: Object as PropType<StatusFilterConfig | undefined>,
    default: undefined,
  },
  /** 持久化配置：true / key 字符串 / 配置对象 */
  persistence: {
    type: [Boolean, String, Object] as PropType<boolean | string | SearchPersistenceConfig>,
    default: false,
  },
  /** 顶部快捷搜索框绑定的字段 key，默认自动匹配首个 input/textarea 搜索项 */
  quickKey: {
    type: String,
    default: '',
  },
  /** 是否显示顶部快捷搜索输入框 */
  showSearchInput: {
    type: Boolean,
    default: true,
  },
  /** 输出协议模式：newbie / compact / flat */
  outputMode: {
    type: String as PropType<SearchOutputMode>,
    default: undefined,
  },
  /** 是否禁用条件切换 */
  disableConditions: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 是否在搜索条件变化后自动防抖触发搜索 */
  autoQuery: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 顶部快捷搜索框占位文案 */
  placeholder: {
    type: String,
    default: undefined,
  },
  /** 搜索按钮文案 */
  searchText: {
    type: String,
    default: undefined,
  },
  /** 重置按钮文案 */
  resetText: {
    type: String,
    default: undefined,
  },
  /** 筛选按钮文案 */
  filterText: {
    type: String,
    default: undefined,
  },
  /** 排序按钮文案 */
  sortText: {
    type: String,
    default: undefined,
  },
  /** 按字段类型统一格式化查询值 */
  valueFormatter: {
    type: Object as PropType<SearchValueFormatterMap | null>,
    default: undefined,
  },
}

import type { PropType } from 'vue'
import type { ListProps, PaginationProps, PullRefreshProps, StickyProps } from '@varlet/ui'
import type { PaginationRequestKeys, PaginationResult } from './config'

export const paginationProps = {
  /** 请求数据 URL */
  url: {
    type: String,
    default: '',
  },
  /** 嵌入 EnSearch 的配置对象 */
  search: {
    type: Object as PropType<Record<string, any> | null>,
    default: null,
  },
  /** 请求附带额外参数 */
  extraData: {
    type: Object as PropType<Record<string, any>>,
    default: () => ({}),
  },
  /** 持久化配置：true 使用 URL Hash，字符串作为自定义 key */
  persistence: {
    type: [Boolean, String] as PropType<boolean | string>,
    default: false,
  },
  /** 自定义请求函数（优先于 url + useFetch） */
  request: {
    type: Function as PropType<(params: Record<string, any>) => Promise<any>>,
    default: undefined,
  },
  /** 下拉刷新配置（boolean 或 PullRefreshProps） */
  pullRefresh: {
    type: [Boolean, Object] as PropType<boolean | Partial<PullRefreshProps> | undefined>,
    default: undefined,
  },
  /** 搜索栏是否吸顶（boolean 或 StickyProps） */
  searchFixed: {
    type: [Boolean, Object] as PropType<boolean | Partial<StickyProps> | undefined>,
    default: undefined,
  },
  /** 请求方式：get / post */
  method: {
    type: String as PropType<'get' | 'post'>,
    default: undefined,
  },
  /** 是否自动加载 */
  autoLoad: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 每页条数 */
  pageSize: {
    type: Number,
    default: undefined,
  },
  /** 加载后数据标准化回调 */
  afterFetched: {
    type: Function as PropType<((res: any) => PaginationResult) | null>,
    default: undefined,
  },
  /** 空数据文案 */
  emptyText: {
    type: String,
    default: undefined,
  },
  /** 加载中文案 */
  loadingText: {
    type: String,
    default: undefined,
  },
  /** 加载完毕文案 */
  finishText: {
    type: String,
    default: undefined,
  },
  /** 加载失败文案 */
  errorText: {
    type: String,
    default: undefined,
  },
  /** 滚动条与底部距离小于 offset 时触发加载 */
  offset: {
    type: [Number, String] as PropType<number | string>,
    default: undefined,
  },
  /** 是否单页分页条模式 */
  singlePage: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 请求分页字段映射 */
  requestKeys: {
    type: Object as PropType<Partial<PaginationRequestKeys>>,
    default: undefined,
  },
  /** 透传给 Varlet List 的原生属性 */
  listProps: {
    type: Object as PropType<Partial<ListProps>>,
    default: undefined,
  },
  /** 透传给 Varlet Pagination 的原生属性 */
  paginationProps: {
    type: Object as PropType<Partial<PaginationProps>>,
    default: undefined,
  },
}

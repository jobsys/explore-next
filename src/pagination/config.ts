import type { ListProps, PaginationProps, PullRefreshProps, StickyProps } from '@varlet/ui'

export const paginationNamespace = 'pagination'

export interface PaginationRequestKeys {
  currentPage: string
  pageSize: string
}

export interface PaginationResult<T = any> {
  items: T[]
  totalSize: number
  currentPage: number
  errorMessage?: string
}

export interface EnPaginationConfig {
  /** 请求分页参数字段映射 */
  requestKeys: PaginationRequestKeys
  /** 每页条数 */
  pageSize: number
  /** 请求方式：get / post */
  method: 'get' | 'post'
  /** 下拉刷新配置（boolean 或 PullRefreshProps） */
  pullRefresh: boolean | Partial<PullRefreshProps>
  /** 搜索栏吸顶配置（boolean 或 StickyProps） */
  searchFixed: boolean | Partial<StickyProps>
  /** 是否在挂载/触发检查时自动加载 */
  autoLoad: boolean
  /** 是否启用单页分页条模式（关闭无限滚动） */
  singlePage: boolean
  /** 空数据提示文案 */
  emptyText: string
  /** 加载中文案 */
  loadingText: string
  /** 加载完毕文案 */
  finishText: string
  /** 加载失败文案 */
  errorText: string
  /** 距离底部多少像素触发加载 */
  offset: number | string
  /** 接口响应标准化回调 */
  afterFetched: ((res: any) => PaginationResult) | null
  /** 透传给 Varlet List 的原生属性 */
  listProps: Partial<ListProps>
  /** 透传给 Varlet Pagination 的原生属性 */
  paginationProps: Partial<PaginationProps>
}

export const paginationDefaults: EnPaginationConfig = {
  /** 请求分页参数字段映射 */
  requestKeys: {
    currentPage: 'page',
    pageSize: 'page_size',
  },
  /** 每页条数 */
  pageSize: 10,
  /** 请求方式：get / post */
  method: 'get',
  /** 下拉刷新配置 */
  pullRefresh: true,
  /** 搜索栏吸顶配置 */
  searchFixed: true,
  /** 是否自动加载 */
  autoLoad: true,
  /** 是否单页分页条模式 */
  singlePage: false,
  /** 空数据提示文案 */
  emptyText: '暂无内容',
  /** 加载中文案 */
  loadingText: '加载中...',
  /** 加载完毕文案 */
  finishText: '加载完毕',
  /** 加载失败文案 */
  errorText: '加载失败，点击重新加载',
  /** 触发加载的底部偏移量 */
  offset: 100,
  /** 接口响应标准化回调 */
  afterFetched: null,
  /** 透传给 Varlet List 的原生属性 */
  listProps: {},
  /** 透传给 Varlet Pagination 的原生属性 */
  paginationProps: {},
}

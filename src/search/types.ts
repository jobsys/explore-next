import type { VNodeChild } from 'vue'

export type SearchCondition =
  | 'equal'
  | 'notEqual'
  | 'include'
  | 'exclude'
  | 'lessThan'
  | 'greaterThan'
  | 'between'
  | 'null'
  | 'notNull'

export type SearchItemType =
  | 'input'
  | 'number'
  | 'date'
  | 'datetime'
  | 'select'
  | 'cascade'
  | 'switch'
  | 'textarea'
  | 'segmented'

export type SearchOutputMode = 'newbie' | 'compact' | 'flat'

export interface SearchConditionOption {
  label: string
  value: SearchCondition
}

export interface SearchFieldNames {
  label?: string
  text?: string
  value?: string
  children?: string
}

export interface SearchOptionItem {
  label: string
  text?: string
  value: string | number | boolean
  count?: number
  disabled?: boolean
  children?: SearchOptionItem[]
  [key: string]: any
}

export interface SearchItemConfig {
  key: string
  title: string
  type?: SearchItemType
  sortOrder?: number
  expandable?: boolean | Record<string, any>
  options?:
    | SearchOptionItem[]
    | (string | number)[]
    | (() => SearchOptionItem[] | (string | number)[])
  inputProps?: Record<string, any>
  disableConditions?: boolean
  conditions?: SearchCondition[]
  defaultValue?: any | (() => any)
  defaultCondition?: SearchCondition | (() => SearchCondition)
  customRender?: (ctx: {
    item: SearchItemConfig
    queryForm: Record<string, QueryFieldState>
    context: Record<string, any>
  }) => {
    conditions?: SearchConditionOption[]
    Component?: VNodeChild
    displayValue?: VNodeChild
    onComponentOpen?: () => void
    collectItem?: () => { value: any; searchLabel?: string | null }
  }
  collectItem?: (ctx: {
    item: SearchItemConfig
    queryForm: Record<string, QueryFieldState>
  }) => { value: any; searchLabel?: string | null }
}

export interface SortColumnConfig {
  key: string
  title: string
  direction?: 'asc' | 'desc'
  sortOrder?: number
}

export interface StatusFilterConfig {
  key?: string
  title?: string
  options:
    | SearchOptionItem[]
    | (string | number)[]
    | (() => SearchOptionItem[] | (string | number)[])
  defaultValue?: any | (() => any)
  allValue?: any
  condition?: SearchCondition
  defaultCondition?: SearchCondition
  queryType?: SearchItemType
  immediate?: boolean
  counts?: Record<string, number>
  countRequest?: (ctx: {
    query: Record<string, SearchQueryEntry>
    queryForm: Record<string, QueryFieldState>
    statusKey: string
    allValue: any
    options: SearchOptionItem[]
    signal?: AbortSignal
  }) => Promise<any> | any
  onCountError?: (error: unknown) => void
  labelRender?: (option: SearchOptionItem) => VNodeChild
  inputProps?: Record<string, any>
  span?: number
}

export interface SearchPersistenceConfig {
  key?: string
  storage?: 'memory' | 'local'
}

export interface QueryFieldState {
  value: any
  type: SearchItemType
  condition: SearchCondition
}

export interface SearchQueryEntry {
  condition: SearchCondition
  type: SearchItemType
  value: any
}

export interface CompactQueryEntry {
  c: SearchCondition
  t: SearchItemType
  v: any
}

export interface SearchPayload {
  newbieQuery?: Record<string, SearchQueryEntry>
  _q?: Record<string, CompactQueryEntry>
  newbieSort?: Record<string, 'asc' | 'desc'>
  persistence?: boolean
  [key: string]: any
}

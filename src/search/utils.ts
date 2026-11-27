import dayjs from 'dayjs'
import {
  isArray,
  isFunction,
  isNull,
  isNumber,
  isObject,
  isPlainObject,
  isString,
  isUndefined,
} from 'lodash-es'
import { useCache, useSm3 } from '../hooks'
import type {
  CompactQueryEntry,
  QueryFieldState,
  SearchCondition,
  SearchConditionOption,
  SearchFieldNames,
  SearchItemConfig,
  SearchOptionItem,
  SearchOutputMode,
  SearchPayload,
  SearchPersistenceConfig,
  SearchQueryEntry,
} from './types'

export const CONDITION_LABELS: Record<SearchCondition, string> = {
  equal: '等于',
  notEqual: '不等于',
  include: '包含',
  exclude: '不包含',
  lessThan: '小于',
  greaterThan: '大于',
  between: '介于',
  null: '为空',
  notNull: '不为空',
}

const CASCADE_CONDITION_LABELS: Partial<Record<SearchCondition, string>> = {
  include: '包含子级',
}

const TYPE_CONDITIONS: Record<string, SearchCondition[]> = {
  input: ['equal', 'notEqual', 'include', 'exclude', 'null', 'notNull'],
  textarea: ['equal', 'notEqual', 'include', 'exclude', 'null', 'notNull'],
  number: ['equal', 'notEqual', 'lessThan', 'greaterThan', 'between'],
  date: ['equal', 'lessThan', 'greaterThan', 'between', 'null', 'notNull'],
  datetime: ['equal', 'lessThan', 'greaterThan', 'between', 'null', 'notNull'],
  select: ['equal', 'notEqual', 'include', 'exclude', 'null', 'notNull'],
  cascade: ['equal', 'notEqual', 'include', 'null'],
  switch: ['equal'],
}

export function getConditionsForType(
  type = 'input',
  allowedConditions?: SearchCondition[]
): SearchConditionOption[] {
  const base = TYPE_CONDITIONS[type] || TYPE_CONDITIONS.input
  const filtered =
    allowedConditions && allowedConditions.length
      ? base.filter((c) => allowedConditions.includes(c))
      : base

  return filtered.map((value) => ({
    value,
    label:
      (type === 'cascade' ? CASCADE_CONDITION_LABELS[value] : undefined) ||
      CONDITION_LABELS[value],
  }))
}

export function normalizeOptions(
  options: SearchItemConfig['options'],
  fieldNames?: SearchFieldNames
): SearchOptionItem[] {
  const list = isFunction(options) ? options() : options
  if (!isArray(list)) return []

  const labelKey = fieldNames?.label || fieldNames?.text || 'label'
  const textKey = fieldNames?.text || 'text'
  const valueKey = fieldNames?.value || 'value'
  const childrenKey = fieldNames?.children || 'children'

  const mapItem = (option: any): SearchOptionItem => {
    if (isString(option) || isNumber(option)) {
      return { label: String(option), text: String(option), value: option }
    }
    const label = option[labelKey] ?? option[textKey] ?? option.label ?? option.text ?? ''
    const value = option[valueKey] ?? option.value
    const children = isArray(option[childrenKey])
      ? option[childrenKey].map(mapItem)
      : undefined

    return {
      ...option,
      label: String(label),
      text: String(label),
      value,
      ...(children ? { children } : {}),
    }
  }

  return list.map(mapItem)
}

export function isValuelessCondition(condition?: SearchCondition): boolean {
  return condition === 'null' || condition === 'notNull'
}

export function getEmptyValueForType(type = 'input'): any {
  if (type === 'number' || type === 'date' || type === 'datetime') {
    return [null, null]
  }
  if (type === 'select' || type === 'cascade') {
    return []
  }
  if (type === 'switch') {
    return undefined
  }
  return ''
}

const ARRAY_VALUE_TYPES = new Set(['select', 'cascade'])
const BETWEEN_VALUE_TYPES = new Set(['number', 'date', 'datetime'])

/**
 * 条件变化或值更新时规整搜索项的值
 */
export function normalizeConditionValue(
  item: SearchItemConfig,
  queryForm: Record<string, QueryFieldState>
): QueryFieldState | undefined {
  const field = queryForm?.[item.key]
  if (!field) return field

  const type = item.type || field.type || 'input'
  const { condition, value } = field

  if (isValuelessCondition(condition)) {
    field.value = getEmptyValueForType(type)
    return field
  }

  if (type === 'cascade') {
    if (!isArray(value)) {
      field.value = isNull(value) || isUndefined(value) || value === '' ? [] : [value]
    }
    return field
  }

  if (type === 'select') {
    const arr = isArray(value)
      ? value.filter((v) => !isNull(v) && !isUndefined(v) && v !== '')
      : !isNull(value) && !isUndefined(value) && value !== ''
        ? [value]
        : []
    if (condition === 'equal' || condition === 'notEqual') {
      field.value = arr.length ? [arr[0]] : []
    } else {
      field.value = arr
    }
    return field
  }

  if (type === 'number') {
    const tuple: [number | null, number | null] = isArray(value)
      ? [value[0] ?? null, value[1] ?? null]
      : [isNumber(value) ? value : null, null]
    if (
      condition === 'between' &&
      isNumber(tuple[0]) &&
      Number.isFinite(tuple[0]) &&
      isNumber(tuple[1]) &&
      Number.isFinite(tuple[1]) &&
      tuple[0] > tuple[1]
    ) {
      field.value = [tuple[1], tuple[0]]
    } else {
      field.value = tuple
    }
    return field
  }

  if (type === 'date' || type === 'datetime') {
    const tuple: [any, any] = isArray(value) ? [value[0] ?? null, value[1] ?? null] : [value ?? null, null]
    if (condition === 'between' && tuple[0] && tuple[1]) {
      const d0 = dayjs(tuple[0])
      const d1 = dayjs(tuple[1])
      if (d0.isValid() && d1.isValid() && d0.isAfter(d1)) {
        field.value = [tuple[1], tuple[0]]
        return field
      }
    }
    field.value = tuple
    return field
  }

  return field
}

export function formatSearchOutput(
  rawQuery: Record<string, SearchQueryEntry>,
  sortForm: Record<string, 'asc' | 'desc'>,
  outputMode: SearchOutputMode = 'newbie'
): SearchPayload {
  if (outputMode === 'compact') {
    const _q: Record<string, CompactQueryEntry> = {}
    Object.keys(rawQuery).forEach((key) => {
      const entry = rawQuery[key]
      _q[key] = {
        c: entry.condition,
        t: entry.type,
        v: entry.value,
      }
    })
    return {
      _q,
      newbieSort: sortForm,
    }
  }

  if (outputMode === 'flat') {
    const flat: Record<string, any> = {}
    Object.keys(rawQuery).forEach((key) => {
      flat[key] = rawQuery[key].value
    })
    if (Object.keys(sortForm).length) {
      flat.newbieSort = sortForm
    }
    return flat
  }

  return {
    newbieQuery: rawQuery,
    newbieSort: sortForm,
  }
}

export function toCount(value: unknown): number | undefined {
  if (isNumber(value)) return Number.isFinite(value) ? value : undefined
  if (isString(value) && value.trim() !== '') {
    const count = Number(value)
    return Number.isFinite(count) ? count : undefined
  }
  return undefined
}

export function normalizeStatusCounts(result: any, allValue: any): Record<string, number> {
  const counts: Record<string, number> = {}
  const put = (value: any, count: unknown) => {
    if (isNull(value) || isUndefined(value)) return
    const normalized = toCount(count)
    if (isUndefined(normalized)) return
    counts[String(value)] = normalized
  }

  if (isArray(result)) {
    result.forEach((item) => put(item?.value, item?.count))
    return counts
  }
  if (!isPlainObject(result)) return counts

  if (isPlainObject(result.counts)) {
    Object.keys(result.counts).forEach((key) => put(key, result.counts[key]))
    put(allValue, result.total)
  } else {
    put(allValue, result.total)
    Object.keys(result).forEach((key) => {
      if (key !== 'total') put(key, result[key])
    })
  }

  return counts
}

/********** 持久化快照 **********/

export const SEARCH_SNAPSHOT_VERSION = 1

export interface SearchSnapshot {
  version: number
  form: Record<string, { condition: SearchCondition; type: string; value?: any }>
  sort: Record<string, 'asc' | 'desc'>
}

const isDateLike = (value: any): boolean =>
  dayjs.isDayjs(value) || Object.prototype.toString.call(value) === '[object Date]'

const encodeSnapshotValue = (value: any): any => {
  if (isUndefined(value)) return undefined
  if (isDateLike(value)) return dayjs(value).toISOString()
  if (isArray(value)) return value.map((item) => (isUndefined(item) ? null : encodeSnapshotValue(item)))
  if (isPlainObject(value)) {
    const res: Record<string, any> = {}
    Object.keys(value).forEach((k) => {
      const encoded = encodeSnapshotValue(value[k])
      if (!isUndefined(encoded)) res[k] = encoded
    })
    return res
  }
  return value
}

const decodeSnapshotValue = (type: string, value: any): any => {
  if (isNull(value) || isUndefined(value)) return value
  if (type === 'date' || type === 'datetime') {
    const fmt = type === 'datetime' ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD'
    const toStr = (v: any) => {
      if (isNull(v) || isUndefined(v) || v === '') return null
      const d = dayjs(v)
      return d.isValid() ? d.format(fmt) : v
    }
    return isArray(value) ? value.map(toStr) : toStr(value)
  }
  return value
}

const hasMeaningfulValue = (value: any): boolean => {
  if (isArray(value)) {
    return value.some((item) => !isNull(item) && !isUndefined(item) && item !== '')
  }
  return !isNull(value) && !isUndefined(value) && value !== ''
}

export function createSearchSnapshot(
  queryForm: Record<string, QueryFieldState> = {},
  sortForm: Record<string, 'asc' | 'desc'> = {}
): SearchSnapshot {
  const form: SearchSnapshot['form'] = {}
  Object.keys(queryForm).forEach((key) => {
    const field = queryForm[key]
    if (!field) return
    if (!isValuelessCondition(field.condition) && !hasMeaningfulValue(field.value)) return
    const encoded = encodeSnapshotValue(field.value)
    const entry: { condition: SearchCondition; type: string; value?: any } = {
      condition: field.condition,
      type: field.type,
    }
    if (!isUndefined(encoded)) entry.value = encoded
    form[key] = entry
  })
  return {
    version: SEARCH_SNAPSHOT_VERSION,
    form,
    sort: { ...sortForm },
  }
}

export function isSearchSnapshot(snapshot: unknown): snapshot is SearchSnapshot {
  return (
    isObject(snapshot) &&
    (snapshot as SearchSnapshot).version === SEARCH_SNAPSHOT_VERSION &&
    isObject((snapshot as SearchSnapshot).form)
  )
}

export function applySearchSnapshot(
  snapshot: unknown,
  queryForm: Record<string, QueryFieldState>
): boolean {
  if (!isSearchSnapshot(snapshot)) return false

  Object.keys(snapshot.form).forEach((key) => {
    const saved = snapshot.form[key]
    const field = queryForm[key]
    if (!field || !isObject(saved)) return

    if (!isUndefined(saved.condition)) field.condition = saved.condition
    if (!isUndefined(saved.value)) {
      const targetType = field.type || saved.type
      let decoded = decodeSnapshotValue(saved.type || field.type, saved.value)
      if (ARRAY_VALUE_TYPES.has(targetType) && !isArray(decoded)) {
        decoded = isNull(decoded) || isUndefined(decoded) ? [] : [decoded]
      } else if (BETWEEN_VALUE_TYPES.has(targetType) && !isArray(decoded)) {
        decoded = [decoded ?? null, null]
      }
      field.value = decoded
    }
  })

  return true
}

export function readSearchSort(snapshot: unknown): Record<string, 'asc' | 'desc'> {
  if (!isSearchSnapshot(snapshot) || !isObject(snapshot.sort)) return {}
  const sort: Record<string, 'asc' | 'desc'> = {}
  Object.keys(snapshot.sort).forEach((key) => {
    const dir = snapshot.sort[key]
    if (dir === 'asc' || dir === 'desc') sort[key] = dir
  })
  return sort
}

export function createPersistenceCache(
  persistence?: boolean | string | SearchPersistenceConfig
) {
  if (!persistence) return null
  const cfg: SearchPersistenceConfig = isPlainObject(persistence)
    ? (persistence as SearchPersistenceConfig)
    : {}
  const rawKey = isString(persistence)
    ? `${typeof location !== 'undefined' ? location.pathname : ''}_${persistence}`
    : cfg.key
      ? `${typeof location !== 'undefined' ? location.pathname : ''}_${cfg.key}`
      : typeof location !== 'undefined'
        ? location.href
        : 'default'

  const cacheKey = `enSearch_${useSm3(rawKey)}`
  const storage =
    cfg.storage === 'local' && typeof localStorage !== 'undefined' ? localStorage : undefined
  return useCache<SearchSnapshot>(cacheKey, storage)
}

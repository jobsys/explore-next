import {
  computed,
  defineComponent,
  nextTick,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  watch,
  type WatchStopHandle,
} from 'vue'
import {
  ActionSheet,
  Button as VarButton,
  Chip as VarChip,
  DatePicker as VarDatePicker,
  Icon as VarIcon,
  Input as VarInput,
  Picker,
  Popup as VarPopup,
  Tab as VarTab,
  Tabs as VarTabs,
} from '@varlet/ui'
import dayjs from 'dayjs'
import {
  cloneDeep,
  concat,
  every,
  find,
  isArray,
  isBoolean,
  isFunction,
  isNull,
  isNumber,
  isPlainObject,
  isUndefined,
  orderBy,
} from 'lodash-es'
import { useFindLabelsFromPath } from '../hooks'
import PickerPopup from '../form/PickerPopup'
import { useComponentConfig } from '../provider/config'
import { searchDefaults, searchNamespace } from './config'
import { searchProps } from './props'
import type {
  QueryFieldState,
  SearchCondition,
  SearchItemConfig,
  SearchOptionItem,
  SearchQueryEntry,
  SortColumnConfig,
} from './types'
import {
  applySearchSnapshot,
  createPersistenceCache,
  createSearchSnapshot,
  formatSearchOutput,
  getConditionsForType,
  getEmptyValueForType,
  isValuelessCondition,
  normalizeConditionValue,
  normalizeOptions,
  normalizeStatusCounts,
  readSearchSort,
  toCount,
} from './utils'
import './index.less'

const VarActionSheet = ActionSheet.Component
const VarPicker = Picker.Component

const STATUS_ITEM_TYPE = 'segmented'
const STATUS_DEFAULT_ALL_VALUE = ''
const AUTO_QUERY_DELAY = 300

const resolveColumns = <T,>(columns: T[] | (() => T[]) | undefined): T[] =>
  (isFunction(columns) ? columns() : columns) || []

interface ActiveChip {
  key: string
  label: string
  isSort: boolean
}

export default defineComponent({
  name: 'EnSearch',
  props: searchProps,
  emits: ['search', 'reset', 'change'],
  setup(props, { emit, expose, slots }) {
    const config = useComponentConfig(searchNamespace, searchDefaults, props)

    const state = reactive({
      queryForm: {} as Record<string, QueryFieldState>,
      fieldColumns: [] as SearchItemConfig[],
      expandColumns: [] as SearchItemConfig[],
      sortColumns: [] as SortColumnConfig[],
      sortTargetKeys: [] as string[],
      activeChips: [] as ActiveChip[],

      showFilterDrawer: false,
      showSortPopup: false,
      showConditionSheet: false,
      conditionSheetTarget: null as SearchItemConfig | null,

      showDatePicker: false,
      datePickerTarget: null as SearchItemConfig | null,
      draftDateValue: '' as string | string[],

      showCascadePicker: false,
      cascadePickerTarget: null as SearchItemConfig | null,
      draftCascadeValue: [] as (string | number)[],

      statusCounts: {} as Record<string, number>,
      statusCountsKey: null as string | null,
      statusCountsLoading: false,
    })

    const cascadePickerRef = ref<any>(null)
    const statusTabsRef = ref<any>(null)

    /********** 状态分段配置 **********/
    const statusConfig = computed(() => {
      if (props.statusFilter) return props.statusFilter
      return (
        resolveColumns(props.filterableColumns).find((c) => c?.type === STATUS_ITEM_TYPE) || null
      )
    })

    const statusKey = computed(() => statusConfig.value?.key || 'status')

    const statusAllValue = computed(() => {
      const allVal = statusConfig.value?.allValue
      return isUndefined(allVal) ? STATUS_DEFAULT_ALL_VALUE : allVal
    })

    const pickStatusCount = (value: any): number | undefined => {
      const candidates = [
        state.statusCounts?.[String(value)],
        statusConfig.value?.counts?.[String(value)],
      ]
      for (const candidate of candidates) {
        const count = toCount(candidate)
        if (!isUndefined(count)) return count
      }
      return undefined
    }

    const statusOptions = computed<SearchOptionItem[]>(() => {
      const sc = statusConfig.value
      if (!sc) return []
      const allVal = statusAllValue.value
      return normalizeOptions(sc.options).map((option) => {
        const value = isNull(option.value) || isUndefined(option.value) ? allVal : option.value
        const count = pickStatusCount(value) ?? toCount(option.count)
        return { ...option, value, count }
      })
    })

    const statusValue = computed(() => {
      const value = state.queryForm[statusKey.value]?.value
      return isArray(value) ? value[0] : value
    })

    const activeStatusIndex = computed(() => {
      const idx = statusOptions.value.findIndex((opt) => opt.value === statusValue.value)
      return idx >= 0 ? idx : 0
    })

    watch(
      () => statusOptions.value.map((opt) => `${opt.label}:${opt.count ?? ''}`).join('|'),
      () => {
        nextTick(() => {
          statusTabsRef.value?.resize?.()
        })
      },
    )

    const resolveStatusDefault = () => {
      const sc = statusConfig.value
      if (!sc) return undefined
      const options = statusOptions.value
      let value = sc.defaultValue
      if (isFunction(value)) value = value()
      const matched = options.find((opt) => opt.value === value)
      return matched ? matched.value : options[0]?.value
    }

    /********** 自动搜索防抖 **********/
    let autoQueryTimer: ReturnType<typeof setTimeout> | null = null
    let autoQueryReady = false
    let suppressAutoQuery = false

    const clearAutoQueryTimer = () => {
      if (autoQueryTimer) {
        clearTimeout(autoQueryTimer)
        autoQueryTimer = null
      }
    }

    const scheduleAutoQuery = () => {
      clearAutoQueryTimer()
      autoQueryTimer = setTimeout(() => {
        autoQueryTimer = null
        if (!config.value.autoQuery) return
        onSearch()
      }, AUTO_QUERY_DELAY)
    }

    /********** 状态计数请求 **********/
    let countRequestId = 0
    let countAbortController: AbortController | null = null
    let lastCountSignature: string | null = null

    const stableStringify = (value: any): string => {
      if (isArray(value)) return `[${value.map((item) => stableStringify(item)).join(',')}]`
      if (isPlainObject(value)) {
        return `{${Object.keys(value)
          .sort()
          .map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`)
          .join(',')}}`
      }
      return JSON.stringify(value) ?? 'null'
    }

    async function requestStatusCounts(query: Record<string, SearchQueryEntry>, force = false) {
      const sc = statusConfig.value
      if (!sc || !isFunction(sc.countRequest) || !statusOptions.value.length) {
        return null
      }

      const baseQuery = { ...query }
      delete baseQuery[statusKey.value]

      const signature = stableStringify(baseQuery)
      if (!force && signature === lastCountSignature) return null
      lastCountSignature = signature

      countAbortController?.abort()
      const controller = typeof AbortController === 'undefined' ? null : new AbortController()
      countAbortController = controller

      const requestId = ++countRequestId
      state.statusCountsLoading = true

      try {
        const result = await sc.countRequest({
          query: baseQuery,
          queryForm: state.queryForm,
          statusKey: statusKey.value,
          allValue: statusAllValue.value,
          options: statusOptions.value,
          signal: controller?.signal,
        })

        if (requestId !== countRequestId) return null
        state.statusCounts = normalizeStatusCounts(result, statusAllValue.value)
        return state.statusCounts
      } catch (error) {
        if (requestId !== countRequestId) return null
        lastCountSignature = null
        if (isFunction(sc.onCountError)) {
          sc.onCountError(error)
        } else {
          console.error('[EnSearch] statusFilter.countRequest 执行失败', error)
        }
        return null
      } finally {
        if (requestId === countRequestId) {
          state.statusCountsLoading = false
          countAbortController = null
        }
      }
    }

    function refreshStatusCounts(force = true) {
      if (!isFunction(statusConfig.value?.countRequest) || !statusOptions.value.length) {
        return Promise.resolve(null)
      }
      return requestStatusCounts(collectQueryForm(false), force)
    }

    /********** 条件值监听 **********/
    const conditionWatchers: WatchStopHandle[] = []

    const stopConditionWatchers = () => {
      while (conditionWatchers.length) {
        conditionWatchers.pop()?.()
      }
    }

    const setupConditionWatchers = () => {
      stopConditionWatchers()
      concat(state.fieldColumns, state.expandColumns).forEach((item) => {
        const stop = watch(
          () => state.queryForm[item.key]?.condition,
          () => normalizeConditionValue(item, state.queryForm)
        )
        conditionWatchers.push(stop)
      })
    }

    onUnmounted(() => {
      stopConditionWatchers()
      clearAutoQueryTimer()
      countRequestId += 1
      countAbortController?.abort()
    })

    /********** 初始化 **********/
    const init = () => {
      const form: Record<string, QueryFieldState> = {}
      const expandColumns: SearchItemConfig[] = []
      const fieldColumns: SearchItemConfig[] = []
      const sortColumns: SortColumnConfig[] = []
      const defaultSortKeys: string[] = []
      const sc = statusConfig.value

      const nextCountKey = sc ? statusKey.value : null
      if (state.statusCountsKey !== nextCountKey) {
        state.statusCounts = {}
        state.statusCountsKey = nextCountKey
        lastCountSignature = null
        countRequestId += 1
        countAbortController?.abort()
      }

      const persistCache = createPersistenceCache(props.persistence)
      const snapshot = persistCache ? persistCache.get() : undefined
      const persistedSort = readSearchSort(snapshot)

      resolveColumns(props.filterableColumns).forEach((column) => {
        const item = cloneDeep(column)

        if (sc && (item.type === STATUS_ITEM_TYPE || item.key === statusKey.value)) {
          return
        }

        if (isUndefined(item.sortOrder)) {
          item.sortOrder = 0
        }

        item.type = item.type || 'input'
        if (item.expandable) {
          if (!item.options) {
            console.error('[EnSearch] expandable 为 true 时必须提供 options 属性')
            return
          }
          item.type = 'select'
          expandColumns.push(item)
        } else {
          fieldColumns.push(item)
        }

        let value = getEmptyValueForType(item.type)
        const availConditions = getConditionsForType(item.type, item.conditions)
        let condition: SearchCondition = availConditions[0]?.value || 'equal'

        if (!isUndefined(item.defaultValue)) {
          value = isFunction(item.defaultValue) ? item.defaultValue() : item.defaultValue
        }

        if (item.conditions && item.conditions.length === 1) {
          condition = item.conditions[0]
        } else if (item.defaultCondition) {
          condition = isFunction(item.defaultCondition)
            ? item.defaultCondition()
            : item.defaultCondition
        }

        if (item.type === 'switch') {
          value = isBoolean(value) ? (value ? 'checked' : 'unchecked') : undefined
        }

        form[item.key] = {
          value,
          type: item.type,
          condition,
        }

        normalizeConditionValue(item, form)
      })

      resolveColumns(props.sortableColumns).forEach((column) => {
        const item = cloneDeep(column)
        if (!isUndefined(persistedSort[column.key])) {
          defaultSortKeys.push(column.key)
          item.direction = persistedSort[column.key]
        } else if (column.direction === 'asc' || column.direction === 'desc') {
          defaultSortKeys.push(column.key)
        }
        sortColumns.push(item)
      })

      if (sc && statusOptions.value.length) {
        form[statusKey.value] = {
          value: resolveStatusDefault(),
          type: STATUS_ITEM_TYPE,
          condition: sc.condition || sc.defaultCondition || 'equal',
        }
      }

      applySearchSnapshot(snapshot, form)

      if (sc && form[statusKey.value]) {
        const field = form[statusKey.value]
        const rawVal = isArray(field.value) ? field.value[0] : field.value
        const matched = statusOptions.value.find((opt) => opt.value === rawVal)
        field.value = matched ? matched.value : resolveStatusDefault()
        field.type = STATUS_ITEM_TYPE
        field.condition = sc.condition || sc.defaultCondition || 'equal'
      }

      state.queryForm = form
      state.sortColumns = orderBy(sortColumns, ['sortOrder'], ['desc'])
      state.fieldColumns = orderBy(fieldColumns, ['sortOrder'], ['desc'])
      state.expandColumns = orderBy(expandColumns, ['sortOrder'], ['desc'])
      state.sortTargetKeys = defaultSortKeys

      setupConditionWatchers()
    }

    watch(
      () => [props.filterableColumns, props.sortableColumns],
      () => {
        autoQueryReady = false
        init()
        nextTick(() => {
          autoQueryReady = true
        })
      },
      { immediate: true }
    )

    watch(
      () => [
        !!statusConfig.value,
        statusKey.value,
        isFunction(statusConfig.value?.defaultValue) ? undefined : statusConfig.value?.defaultValue,
        statusConfig.value?.condition,
      ],
      () => {
        autoQueryReady = false
        init()
        nextTick(() => {
          autoQueryReady = true
          refreshStatusCounts()
        })
      }
    )

    watch(
      () => state.queryForm,
      () => {
        emit('change', state.queryForm)
        if (!autoQueryReady || suppressAutoQuery || !config.value.autoQuery) return
        scheduleAutoQuery()
      },
      { deep: true }
    )

    /********** 采集查询条件与排序 **********/
    const collectItemValue = (item: SearchItemConfig): { value: any; searchLabel: string | null } => {
      const field = state.queryForm[item.key]
      if (!field) return { value: null, searchLabel: null }

      if (item.collectItem) {
        const customRes = item.collectItem({ item, queryForm: state.queryForm })
        return {
          value: customRes?.value ?? null,
          searchLabel: customRes?.searchLabel ?? null,
        }
      }

      const type = field.type || item.type || 'input'
      const conditions = getConditionsForType(type, item.conditions)
      const condLabel = find(conditions, { value: field.condition })?.label || ''

      if (isValuelessCondition(field.condition)) {
        return {
          value: null,
          searchLabel: `${item.title}${condLabel}`,
        }
      }

      if (type === 'number') {
        const arr = isArray(field.value) ? field.value : [field.value, null]
        if (field.condition === 'between' && every(arr, (v) => isNumber(v) && Number.isFinite(v))) {
          return {
            value: [arr[0], arr[1]],
            searchLabel: `${item.title}${condLabel}: ${arr[0]} - ${arr[1]}`,
          }
        }
        if (field.condition !== 'between' && isNumber(arr[0]) && Number.isFinite(arr[0])) {
          return {
            value: arr[0],
            searchLabel: `${item.title}${condLabel}: ${arr[0]}`,
          }
        }
        return { value: null, searchLabel: null }
      }

      if (type === 'date' || type === 'datetime') {
        const fmt = item.inputProps?.format || (type === 'datetime' ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD')
        const arr = isArray(field.value) ? field.value : [field.value, null]
        const formatOne = (v: any) => {
          if (isNull(v) || isUndefined(v) || v === '') return null
          const d = dayjs(v)
          return d.isValid() ? d.format(fmt) : String(v)
        }
        if (field.condition === 'between') {
          const d0 = formatOne(arr[0])
          const d1 = formatOne(arr[1])
          if (d0 && d1) {
            return {
              value: [d0, d1],
              searchLabel: `${item.title}${condLabel}: ${d0} - ${d1}`,
            }
          }
          return { value: null, searchLabel: null }
        }
        const d0 = formatOne(arr[0])
        if (d0) {
          return {
            value: d0,
            searchLabel: `${item.title}${condLabel}: ${d0}`,
          }
        }
        return { value: null, searchLabel: null }
      }

      if (type === 'select') {
        const opts = normalizeOptions(item.options, item.inputProps?.fieldNames)
        const arr = isArray(field.value) ? field.value : []
        if (field.condition === 'equal' || field.condition === 'notEqual') {
          const val = arr[0]
          if (!isUndefined(val) && !isNull(val) && val !== '') {
            const label = find(opts, { value: val })?.label ?? val
            return {
              value: val,
              searchLabel: `${item.title}${condLabel}: ${label}`,
            }
          }
          return { value: null, searchLabel: null }
        }
        const valid = arr.filter((v) => !isNull(v) && !isUndefined(v) && v !== '')
        if (valid.length > 0) {
          const labels = valid.map((v) => find(opts, { value: v })?.label ?? v).join(',')
          return {
            value: valid,
            searchLabel: `${item.title}${condLabel}: ${labels}`,
          }
        }
        return { value: null, searchLabel: null }
      }

      if (type === 'cascade') {
        const opts = normalizeOptions(item.options, item.inputProps?.fieldNames)
        const arr = isArray(field.value) ? field.value : []
        if (arr.length > 0) {
          const labels = useFindLabelsFromPath(opts, arr, {
            value: item.inputProps?.fieldNames?.value || 'value',
            label: item.inputProps?.fieldNames?.label || 'label',
            children: item.inputProps?.fieldNames?.children || 'children',
          })
          return {
            value: arr,
            searchLabel: `${item.title}${condLabel}: ${labels.join('/')}`,
          }
        }
        return { value: null, searchLabel: null }
      }

      if (type === 'switch') {
        if (field.value === 'checked' || field.value === 'unchecked') {
          const boolVal = field.value === 'checked'
          const yesLabel = (item.options?.[0] as any)?.label || item.options?.[0] || '是'
          const noLabel = (item.options?.[1] as any)?.label || item.options?.[1] || '否'
          return {
            value: boolVal,
            searchLabel: `${item.title}${condLabel}: ${boolVal ? yesLabel : noLabel}`,
          }
        }
        return { value: undefined, searchLabel: null }
      }

      // input / textarea / default
      const val = field.value
      if (!isNull(val) && !isUndefined(val) && val !== '') {
        return {
          value: val,
          searchLabel: `${item.title}${condLabel}: ${val}`,
        }
      }
      return { value: null, searchLabel: null }
    }

    const collectQueryForm = (withLabels = true): Record<string, SearchQueryEntry> => {
      const form: Record<string, SearchQueryEntry> = {}
      const chips: ActiveChip[] = []

      concat(state.fieldColumns, state.expandColumns).forEach((item) => {
        const field = state.queryForm[item.key]
        if (!field) return

        let { value, searchLabel } = collectItemValue(item)
        const { condition, type } = field
        const hasVal =
          (isArray(value) && value.length > 0) ||
          (!isArray(value) && !isNull(value) && !isUndefined(value) && value !== '') ||
          isValuelessCondition(condition)

        if (!hasVal) return

        const formatter = config.value.valueFormatter?.[item.type || type]
        if (formatter && isFunction(formatter) && !isValuelessCondition(condition)) {
          value = isArray(value) ? value.map((v) => formatter(v, item)) : formatter(value, item)
        }

        form[item.key] = { condition, type, value }

        if (withLabels && searchLabel) {
          chips.push({ key: item.key, label: searchLabel, isSort: false })
        }
      })

      const sc = statusConfig.value
      if (sc && statusOptions.value.length) {
        const field = state.queryForm[statusKey.value]
        const rawVal = isArray(field?.value) ? field.value[0] : field?.value
        if (
          !isNull(rawVal) &&
          !isUndefined(rawVal) &&
          rawVal !== '' &&
          rawVal !== statusAllValue.value
        ) {
          form[statusKey.value] = {
            condition: sc.condition || sc.defaultCondition || 'equal',
            type: sc.queryType || 'select',
            value: rawVal,
          }
        }
      }

      if (withLabels) {
        state.activeChips = chips
      }
      return form
    }

    const getSortForm = (withChips = true): Record<string, 'asc' | 'desc'> => {
      const form: Record<string, 'asc' | 'desc'> = {}
      state.sortTargetKeys.forEach((key) => {
        const item = find(state.sortColumns, { key })
        if (!item) return
        const dir = item.direction || 'asc'
        form[key] = dir
        if (withChips) {
          state.activeChips.push({
            key,
            label: `${item.title} ${dir === 'asc' ? '↑' : '↓'}`,
            isSort: true,
          })
        }
      })
      return form
    }

    const getQueryForm = () => collectQueryForm(true)

    const getSearch = () => {
      const rawQuery = collectQueryForm(true)
      const sortForm = getSortForm(true)
      return formatSearchOutput(rawQuery, sortForm, config.value.outputMode)
    }

    const setQueryForm = (fields: Record<string, any>) => {
      suppressAutoQuery = true
      Object.keys(fields).forEach((key) => {
        if (state.queryForm[key]) {
          state.queryForm[key].value = fields[key]
          const col = find(concat(state.fieldColumns, state.expandColumns), { key })
          if (col) normalizeConditionValue(col, state.queryForm)
        } else {
          state.queryForm[key] = {
            value: fields[key],
            type: 'input',
            condition: 'equal',
          }
        }
      })
      nextTick(() => {
        suppressAutoQuery = false
      })
    }

    /********** 交互操作 **********/
    const onSearch = () => {
      state.showFilterDrawer = false
      state.showSortPopup = false

      const rawQuery = collectQueryForm(true)
      const sortForm = getSortForm(true)

      const persistCache = createPersistenceCache(props.persistence)
      if (persistCache) {
        persistCache.set(createSearchSnapshot(state.queryForm, sortForm))
      }

      const payload = formatSearchOutput(rawQuery, sortForm, config.value.outputMode)
      emit('search', payload)
      requestStatusCounts(rawQuery, false)
    }

    const onReset = () => {
      createPersistenceCache(props.persistence)?.remove()
      suppressAutoQuery = true
      init()
      nextTick(() => {
        suppressAutoQuery = false
      })
      emit('reset')
      onSearch()
    }

    const onStatusChange = (value: any) => {
      if (!statusConfig.value) return
      const field = state.queryForm[statusKey.value]
      if (!field) return
      field.value = value
      if (statusConfig.value.immediate === false) return
      suppressAutoQuery = true
      clearAutoQueryTimer()
      onSearch()
      nextTick(() => {
        suppressAutoQuery = false
      })
    }

    const onStatusTabChange = (index: string | number) => {
      const opt = statusOptions.value[Number(index)]
      if (opt) onStatusChange(opt.value)
    }

    const onRemoveChip = (chip: ActiveChip) => {
      if (chip.isSort) {
        const idx = state.sortTargetKeys.indexOf(chip.key)
        if (idx > -1) state.sortTargetKeys.splice(idx, 1)
      } else if (state.queryForm[chip.key]) {
        const col = find(concat(state.fieldColumns, state.expandColumns), { key: chip.key })
        const type = state.queryForm[chip.key].type || col?.type || 'input'
        const avail = getConditionsForType(type, col?.conditions)
        if (isValuelessCondition(state.queryForm[chip.key].condition)) {
          state.queryForm[chip.key].condition = avail[0]?.value || 'equal'
        }
        state.queryForm[chip.key].value = getEmptyValueForType(type)
      }
      onSearch()
    }

    onMounted(() => {
      if (props.persistence) {
        emit('search', {
          persistence: true,
          ...getSearch(),
        })
      } else {
        collectQueryForm(true)
        getSortForm(true)
      }
      refreshStatusCounts(false)
    })

    /********** 快捷搜索列 **********/
    const quickColumn = computed(() => {
      if (props.quickKey) {
        return find(state.fieldColumns, { key: props.quickKey }) || null
      }
      return (
        state.fieldColumns.find((c) => !c.type || c.type === 'input' || c.type === 'textarea') ||
        null
      )
    })

    const activeFilterCount = computed(() => state.activeChips.filter((c) => !c.isSort).length)

    /********** 弹层辅助 **********/
    const openConditionSheet = (item: SearchItemConfig) => {
      state.conditionSheetTarget = item
      state.showConditionSheet = true
    }

    const conditionSheetActions = computed(() => {
      const target = state.conditionSheetTarget
      if (!target) return []
      const conditions = getConditionsForType(target.type || 'input', target.conditions)
      return conditions.map((c) => ({
        name: c.label,
        value: c.value,
        color:
          state.queryForm[target.key]?.condition === c.value
            ? 'var(--color-primary, #1ea69a)'
            : undefined,
      }))
    })

    const onSelectCondition = (action: any) => {
      if (state.conditionSheetTarget && action?.value) {
        state.queryForm[state.conditionSheetTarget.key].condition = action.value
      }
      state.showConditionSheet = false
    }

    const openDatePicker = (item: SearchItemConfig) => {
      state.datePickerTarget = item
      const field = state.queryForm[item.key]
      const arr = isArray(field?.value) ? field.value : [field?.value, null]
      if (field?.condition === 'between') {
        const d0 = arr[0] ? dayjs(arr[0]).format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD')
        const d1 = arr[1] ? dayjs(arr[1]).format('YYYY-MM-DD') : d0
        state.draftDateValue = [d0, d1]
      } else {
        state.draftDateValue = arr[0]
          ? dayjs(arr[0]).format('YYYY-MM-DD')
          : dayjs().format('YYYY-MM-DD')
      }
      state.showDatePicker = true
    }

    const onConfirmDatePicker = () => {
      const target = state.datePickerTarget
      if (!target) {
        state.showDatePicker = false
        return
      }
      const field = state.queryForm[target.key]
      if (field.condition === 'between') {
        const arr = isArray(state.draftDateValue)
          ? state.draftDateValue
          : [state.draftDateValue, state.draftDateValue]
        field.value = [arr[0] || null, arr[1] || null]
        normalizeConditionValue(target, state.queryForm)
      } else {
        const single = isArray(state.draftDateValue)
          ? state.draftDateValue[0]
          : state.draftDateValue
        field.value = [single || null, null]
      }
      state.showDatePicker = false
    }

    const openCascadePicker = (item: SearchItemConfig) => {
      state.cascadePickerTarget = item
      const field = state.queryForm[item.key]
      state.draftCascadeValue = isArray(field?.value) ? [...field.value] : []
      state.showCascadePicker = true
    }

    const onConfirmCascadePopup = () => {
      if (cascadePickerRef.value?.confirm) {
        cascadePickerRef.value.confirm()
      } else if (state.cascadePickerTarget) {
        state.queryForm[state.cascadePickerTarget.key].value = [...state.draftCascadeValue]
        state.showCascadePicker = false
      }
    }

    const onCascadePickerConfirm = (values: (string | number)[]) => {
      if (state.cascadePickerTarget) {
        state.queryForm[state.cascadePickerTarget.key].value = [...(values || [])]
      }
      state.showCascadePicker = false
    }

    const toggleSortKey = (key: string) => {
      const idx = state.sortTargetKeys.indexOf(key)
      if (idx > -1) {
        state.sortTargetKeys.splice(idx, 1)
      } else {
        const col = find(state.sortColumns, { key })
        if (col && !col.direction) col.direction = 'asc'
        state.sortTargetKeys.push(key)
      }
    }

    const toggleSortDirection = (col: SortColumnConfig) => {
      col.direction = col.direction === 'asc' ? 'desc' : 'asc'
    }

    const moveSortKey = (key: string, delta: -1 | 1) => {
      const idx = state.sortTargetKeys.indexOf(key)
      if (idx === -1) return
      const nextIdx = idx + delta
      if (nextIdx < 0 || nextIdx >= state.sortTargetKeys.length) return
      const copy = [...state.sortTargetKeys]
      const [moved] = copy.splice(idx, 1)
      copy.splice(nextIdx, 0, moved)
      state.sortTargetKeys = copy
    }

    expose({
      getQueryForm,
      setQueryForm,
      getSortForm,
      getSearch,
      search: onSearch,
      reset: onReset,
      refreshStatusCounts,
      openFilter: () => {
        state.showFilterDrawer = true
      },
      openSort: () => {
        state.showSortPopup = true
      },
    })

    /********** 渲染各类型筛选项 **********/
    const renderFieldControl = (item: SearchItemConfig) => {
      const field = state.queryForm[item.key]
      if (!field) return null

      if (item.customRender) {
        const rendered = item.customRender({ item, queryForm: state.queryForm, context: {} })
        if (rendered?.Component) return rendered.Component
      }

      if (isValuelessCondition(field.condition)) {
        return null
      }

      const type = item.type || 'input'

      if (type === 'number') {
        const isBetween = field.condition === 'between'
        const swapIfBetween = () => normalizeConditionValue(item, state.queryForm)
        return (
          <div class="en-search__range-row">
            <VarInput
              class="en-search__control-input"
              variant="outlined"
              size="small"
              hint={false}
              type="number"
              modelValue={field.value[0] === null ? '' : String(field.value[0])}
              onUpdate:modelValue={(v: string) => {
                field.value[0] = v === '' ? null : Number(v)
              }}
              onBlur={swapIfBetween}
              placeholder={isBetween ? '最小值' : `请输入${item.title}`}
              clearable
            />
            {isBetween && (
              <>
                <span class="en-search__range-sep">-</span>
                <VarInput
                  class="en-search__control-input"
                  variant="outlined"
                  size="small"
                  hint={false}
                  type="number"
                  modelValue={field.value[1] === null ? '' : String(field.value[1])}
                  onUpdate:modelValue={(v: string) => {
                    field.value[1] = v === '' ? null : Number(v)
                  }}
                  onBlur={swapIfBetween}
                  placeholder="最大值"
                  clearable
                />
              </>
            )}
          </div>
        )
      }

      if (type === 'date' || type === 'datetime') {
        const isBetween = field.condition === 'between'
        const arr = isArray(field.value) ? field.value : [field.value, null]
        const text = isBetween
          ? arr[0] && arr[1]
            ? `${arr[0]} ~ ${arr[1]}`
            : ''
          : arr[0]
            ? String(arr[0])
            : ''

        return (
          <VarInput
            class="en-search__control-input en-search__picker-input"
            variant="outlined"
            size="small"
            hint={false}
            readonly
            clearable={Boolean(text)}
            modelValue={text}
            placeholder={`请选择${item.title}`}
            onClick={() => openDatePicker(item)}
            onClear={() => {
              field.value = getEmptyValueForType(type)
            }}
          >
            {{
              'append-icon': () => <VarIcon name="chevron-right" size={16} />,
            }}
          </VarInput>
        )
      }

      if (type === 'select') {
        const opts = normalizeOptions(item.options, item.inputProps?.fieldNames)
        const isSingle = field.condition === 'equal' || field.condition === 'notEqual'
        const selected = isArray(field.value) ? field.value : []

        const onToggleOption = (val: any) => {
          if (isSingle) {
            field.value = selected[0] === val ? [] : [val]
          } else {
            const exists = selected.includes(val)
            field.value = exists ? selected.filter((v) => v !== val) : [...selected, val]
          }
        }

        return (
          <div class="en-search__option-grid">
            {opts.map((opt) => {
              const active = selected.includes(opt.value)
              return (
                <button
                  type="button"
                  key={String(opt.value)}
                  class={['en-search__option-pill', active && 'en-search__option-pill--active']}
                  onClick={() => onToggleOption(opt.value)}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>
        )
      }

      if (type === 'cascade') {
        const opts = normalizeOptions(item.options, item.inputProps?.fieldNames)
        const arr = isArray(field.value) ? field.value : []
        const labels = arr.length
          ? useFindLabelsFromPath(opts, arr, {
              value: item.inputProps?.fieldNames?.value || 'value',
              label: item.inputProps?.fieldNames?.label || 'label',
              children: item.inputProps?.fieldNames?.children || 'children',
            })
          : []
        const text = labels.join('/')

        return (
          <VarInput
            class="en-search__control-input en-search__picker-input"
            variant="outlined"
            size="small"
            hint={false}
            readonly
            clearable={Boolean(text)}
            modelValue={text}
            placeholder={`请选择${item.title}`}
            onClick={() => openCascadePicker(item)}
            onClear={() => {
              field.value = getEmptyValueForType(type)
            }}
          >
            {{
              'append-icon': () => <VarIcon name="chevron-right" size={16} />,
            }}
          </VarInput>
        )
      }

      if (type === 'switch') {
        const yesLabel = (item.options?.[0] as any)?.label || item.options?.[0] || '是'
        const noLabel = (item.options?.[1] as any)?.label || item.options?.[1] || '否'
        const opts = [
          { value: 'checked', label: yesLabel },
          { value: 'unchecked', label: noLabel },
        ]
        return (
          <div class="en-search__option-grid">
            {opts.map((opt) => {
              const active = field.value === opt.value
              return (
                <button
                  type="button"
                  key={opt.value}
                  class={['en-search__option-pill', active && 'en-search__option-pill--active']}
                  onClick={() => {
                    field.value = active ? undefined : opt.value
                  }}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>
        )
      }

      return (
        <VarInput
          class="en-search__control-input"
          variant="outlined"
          size="small"
          hint={false}
          modelValue={field.value ?? ''}
          onUpdate:modelValue={(v: string) => {
            field.value = v
          }}
          placeholder={`请输入${item.title}`}
          clearable
          {...item.inputProps}
        />
      )
    }

    return () => {
      const cfg = config.value
      const sc = statusConfig.value
      const qc = quickColumn.value

      return (
        <div class="en-search">
          {/* 状态分段栏 */}
          {sc && statusOptions.value.length > 0 && (
            <VarTabs
              ref={statusTabsRef}
              class="en-search__status"
              role="tablist"
              aria-label={sc.title || '状态筛选'}
              active={activeStatusIndex.value}
              elevation={false}
              onChange={onStatusTabChange}
            >
              {statusOptions.value.map((opt, idx) => (
                <VarTab key={String(opt.value)} name={idx} class="en-search__status-pill">
                  {sc.labelRender ? (
                    sc.labelRender(opt)
                  ) : (
                    <>
                      <span>{opt.label}</span>
                      {!isUndefined(opt.count) && (
                        <span class="en-search__status-count">{opt.count}</span>
                      )}
                    </>
                  )}
                </VarTab>
              ))}
            </VarTabs>
          )}

          {/* 顶部搜索栏 */}
          {(props.showSearchInput || state.fieldColumns.length > 0 || state.sortColumns.length > 0) && (
            <div class="en-search__bar">
              {props.showSearchInput && qc && state.queryForm[qc.key] && (
                <div class="en-search__search-box">
                  <VarIcon name="magnify" size={18} class="en-search__search-icon" />
                  <input
                    type="search"
                    class="en-search__search-input"
                    value={state.queryForm[qc.key].value ?? ''}
                    onInput={(e: Event) => {
                      state.queryForm[qc.key].value = (e.target as HTMLInputElement).value
                    }}
                    placeholder={qc.inputProps?.placeholder || cfg.placeholder}
                    onKeydown={(e: KeyboardEvent) => {
                      if (e.key === 'Enter') onSearch()
                    }}
                  />
                  {Boolean(state.queryForm[qc.key].value) && (
                    <button
                      type="button"
                      class="en-search__search-clear"
                      aria-label="清除"
                      onClick={() => {
                        state.queryForm[qc.key].value = ''
                        onSearch()
                      }}
                    >
                      <VarIcon name="close-circle" size={16} />
                    </button>
                  )}
                </div>
              )}

              <div class="en-search__actions">
                {state.sortColumns.length > 0 && (
                  <button
                    type="button"
                    class={[
                      'en-search__icon-btn',
                      state.sortTargetKeys.length > 0 && 'en-search__icon-btn--active',
                    ]}
                    aria-label={cfg.sortText}
                    title={cfg.sortText}
                    onClick={() => (state.showSortPopup = true)}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path d="M3 6h18" />
                      <path d="M7 12h10" />
                      <path d="M10 18h4" />
                    </svg>
                    {state.sortTargetKeys.length > 0 && <span class="en-search__icon-dot" />}
                  </button>
                )}

                {state.fieldColumns.length > 0 && (
                  <button
                    type="button"
                    class={[
                      'en-search__icon-btn',
                      activeFilterCount.value > 0 && 'en-search__icon-btn--active',
                    ]}
                    aria-label={cfg.filterText}
                    title={cfg.filterText}
                    onClick={() => (state.showFilterDrawer = true)}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                    </svg>
                    {activeFilterCount.value > 0 && (
                      <span class="en-search__icon-badge">{activeFilterCount.value}</span>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* 快捷展开筛选行 */}
          {state.expandColumns.length > 0 && (
            <div class="en-search__expand">
              {state.expandColumns.map((item) => (
                <div key={item.key} class="en-search__expand-row">
                  <span class="en-search__expand-label">{item.title}:</span>
                  {renderFieldControl(item)}
                </div>
              ))}
            </div>
          )}

          {/* 已激活筛选标签 */}
          {state.activeChips.length > 0 && (
            <div class="en-search__chips">
              {state.activeChips.map((chip) => (
                <VarChip
                  key={`${chip.isSort ? 'sort_' : ''}${chip.key}`}
                  class={['en-search__chip', chip.isSort && 'en-search__chip--sort']}
                  size="small"
                  closeable
                  onClose={() => onRemoveChip(chip)}
                >
                  {chip.label}
                </VarChip>
              ))}
            </div>
          )}

          {slots.default?.()}

          {/* 高级筛选抽屉 */}
          <VarPopup
            show={state.showFilterDrawer}
            onUpdate:show={(v: boolean) => (state.showFilterDrawer = v)}
            position="right"
            safeArea
          >
            <div class="en-search__drawer">
              <div class="en-search__drawer-header">
                <span>{cfg.filterText}</span>
                <VarButton
                  text
                  size="small"
                  onClick={() => (state.showFilterDrawer = false)}
                >
                  <VarIcon name="window-close" size={18} />
                </VarButton>
              </div>

              <div class="en-search__drawer-body">
                {state.fieldColumns.map((item) => {
                  const field = state.queryForm[item.key]
                  if (!field) return null
                  const conditions = getConditionsForType(item.type || 'input', item.conditions)
                  const currentCondLabel =
                    find(conditions, { value: field.condition })?.label || field.condition
                  const canSwitchCond =
                    !cfg.disableConditions && !item.disableConditions && conditions.length > 1

                  return (
                    <div key={item.key} class="en-search__item">
                      <div class="en-search__item-header">
                        <span class="en-search__item-title">{item.title}</span>
                        {canSwitchCond && (
                          <button
                            type="button"
                            class="en-search__condition-pill"
                            onClick={() => openConditionSheet(item)}
                          >
                            <span>{currentCondLabel}</span>
                            <VarIcon name="chevron-down" size={14} />
                          </button>
                        )}
                      </div>
                      {renderFieldControl(item)}
                    </div>
                  )
                })}
              </div>

              <div class="en-search__drawer-footer">
                <VarButton
                  class="en-search__footer-btn"
                  block
                  elevation={false}
                  type="default"
                  onClick={onReset}
                >
                  {cfg.resetText}
                </VarButton>
                <VarButton
                  class="en-search__footer-btn"
                  block
                  elevation={false}
                  type="primary"
                  onClick={onSearch}
                >
                  {cfg.searchText}
                </VarButton>
              </div>
            </div>
          </VarPopup>

          {/* 排序弹窗 */}
          <VarPopup
            show={state.showSortPopup}
            onUpdate:show={(v: boolean) => (state.showSortPopup = v)}
            position="bottom"
            safeArea
          >
            <div class="en-search__sort-popup">
              <div class="en-search__drawer-header">
                <span>{cfg.sortText}设置</span>
                <VarButton text size="small" onClick={() => (state.showSortPopup = false)}>
                  <VarIcon name="window-close" size={18} />
                </VarButton>
              </div>

              <div class="en-search__sort-list">
                {state.sortColumns.map((col) => {
                  const activeIndex = state.sortTargetKeys.indexOf(col.key)
                  const isActive = activeIndex > -1
                  return (
                    <div key={col.key} class="en-search__sort-row">
                      <span class="en-search__sort-title">{col.title}</span>
                      <div class="en-search__sort-controls">
                        {isActive && (
                          <>
                            <VarButton
                              size="mini"
                              outline
                              onClick={() => toggleSortDirection(col)}
                            >
                              {col.direction === 'desc' ? '降序 ↓' : '升序 ↑'}
                            </VarButton>
                            <VarButton
                              size="mini"
                              text
                              disabled={activeIndex === 0}
                              onClick={() => moveSortKey(col.key, -1)}
                            >
                              上移
                            </VarButton>
                            <VarButton
                              size="mini"
                              text
                              disabled={activeIndex === state.sortTargetKeys.length - 1}
                              onClick={() => moveSortKey(col.key, 1)}
                            >
                              下移
                            </VarButton>
                          </>
                        )}
                        <VarButton
                          size="mini"
                          type={isActive ? 'primary' : 'default'}
                          outline={!isActive}
                          onClick={() => toggleSortKey(col.key)}
                        >
                          {isActive ? '已启用' : '启用'}
                        </VarButton>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div class="en-search__drawer-footer">
                <VarButton
                  class="en-search__footer-btn"
                  block
                  elevation={false}
                  type="default"
                  onClick={() => {
                    state.sortTargetKeys = []
                    onSearch()
                  }}
                >
                  {cfg.resetText}
                </VarButton>
                <VarButton
                  class="en-search__footer-btn"
                  block
                  elevation={false}
                  type="primary"
                  onClick={onSearch}
                >
                  {cfg.searchText}
                </VarButton>
              </div>
            </div>
          </VarPopup>

          {/* 条件选择 ActionSheet */}
          <VarActionSheet
            show={state.showConditionSheet}
            onUpdate:show={(v: boolean) => (state.showConditionSheet = v)}
            title={state.conditionSheetTarget ? `${state.conditionSheetTarget.title} - 筛选条件` : '筛选条件'}
            actions={conditionSheetActions.value}
            onSelect={onSelectCondition}
          />

          {/* 日期选择弹窗 */}
          <PickerPopup
            show={state.showDatePicker}
            onUpdate:show={(v: boolean) => (state.showDatePicker = v)}
            title={state.datePickerTarget?.title || '选择日期'}
            onConfirm={onConfirmDatePicker}
          >
            <VarDatePicker
              type="date"
              range={
                state.datePickerTarget
                  ? state.queryForm[state.datePickerTarget.key]?.condition === 'between'
                  : false
              }
              modelValue={state.draftDateValue}
              onUpdate:modelValue={(v: string | string[]) => (state.draftDateValue = v)}
              elevation={false}
            />
          </PickerPopup>

          {/* 级联选择弹窗 */}
          <PickerPopup
            show={state.showCascadePicker}
            onUpdate:show={(v: boolean) => (state.showCascadePicker = v)}
            title={state.cascadePickerTarget?.title || '请选择'}
            onConfirm={onConfirmCascadePopup}
          >
            <VarPicker
              ref={cascadePickerRef}
              cascade
              columns={
                state.cascadePickerTarget
                  ? normalizeOptions(
                      state.cascadePickerTarget.options,
                      state.cascadePickerTarget.inputProps?.fieldNames
                    )
                  : []
              }
              textKey={state.cascadePickerTarget?.inputProps?.fieldNames?.label || 'label'}
              valueKey={state.cascadePickerTarget?.inputProps?.fieldNames?.value || 'value'}
              childrenKey={state.cascadePickerTarget?.inputProps?.fieldNames?.children || 'children'}
              modelValue={state.draftCascadeValue}
              onUpdate:modelValue={(v: (string | number)[]) => (state.draftCascadeValue = v)}
              onConfirm={onCascadePickerConfirm}
              toolbar={false}
            />
          </PickerPopup>
        </div>
      )
    }
  },
})

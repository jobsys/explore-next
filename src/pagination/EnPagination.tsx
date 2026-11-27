import {
  computed,
  defineComponent,
  nextTick,
  onMounted,
  onUnmounted,
  reactive,
  ref,
} from 'vue'
import {
  List as VarList,
  Pagination as VarPagination,
  PullRefresh as VarPullRefresh,
  Result as VarResult,
  Snackbar,
  Sticky as VarSticky,
} from '@varlet/ui'
import { isBoolean, isFunction, isPlainObject, isUndefined, pick } from 'lodash-es'
import { useCache, useFetch, useSm3 } from '../hooks'
import { useComponentConfig } from '../provider/config'
import EnSearch from '../search/EnSearch'
import {
  paginationDefaults,
  paginationNamespace,
  type PaginationResult,
} from './config'
import { paginationProps } from './props'
import './index.less'

interface PersistencePayload {
  empty: boolean
  finished: boolean
  currentPage: number
  totalSize: number
  error: boolean
  items?: any[]
}

function defaultNormalizeResponse(res: any): PaginationResult {
  if (!res || typeof res !== 'object') {
    return { items: [], totalSize: 0, currentPage: 1 }
  }
  if (Array.isArray(res.items)) {
    return {
      items: res.items,
      totalSize: Number(res.totalSize ?? res.total ?? res.items.length),
      currentPage: Number(res.currentPage ?? res.current_page ?? 1),
      errorMessage: res.errorMessage,
    }
  }
  const body = res.result ?? res.data ?? res
  if (body && Array.isArray(body.data)) {
    return {
      items: body.data,
      totalSize: Number(body.total ?? body.data.length),
      currentPage: Number(body.current_page ?? body.currentPage ?? 1),
    }
  }
  if (Array.isArray(body)) {
    return { items: body, totalSize: body.length, currentPage: 1 }
  }
  return { items: [], totalSize: 0, currentPage: 1 }
}

export default defineComponent({
  name: 'EnPagination',
  props: paginationProps,
  emits: ['loaded', 'error'],
  setup(props, { emit, expose, slots }) {
    const config = useComponentConfig(paginationNamespace, paginationDefaults, props)
    const searchRef = ref<any>(null)

    const genPersistenceKey = (prefix = ''): string | null => {
      if (!props.persistence) return null
      const href = typeof location !== 'undefined' ? location.href : 'default'
      const pathname = typeof location !== 'undefined' ? location.pathname : ''
      if (isBoolean(props.persistence)) {
        return `enPagination_${prefix}${useSm3(href)}`
      }
      return `enPagination_${prefix}${useSm3(`${pathname}_${props.persistence}`)}`
    }

    const getStorage = () => (typeof localStorage !== 'undefined' ? localStorage : undefined)

    const mainCacheKey = genPersistenceKey()
    const scrollCacheKey = genPersistenceKey('scroll')

    const persisted: Partial<PersistencePayload> =
      props.persistence && mainCacheKey
        ? useCache<PersistencePayload>(mainCacheKey, getStorage()).get({}) || {}
        : {}

    const state = reactive({
      items: config.value.singlePage ? [] : persisted.items || [],
      loading: false,
      error: persisted.error || false,
      errorMessage: '',
      totalSize: persisted.totalSize || 0,
      currentPage: persisted.currentPage || 1,
      finished: persisted.finished || false,
      empty: persisted.empty || false,
      searchParams: {} as Record<string, any>,
      refreshLoading: false,
      searchLoading: false,
      isFirstLoad: true,
    })

    const savePersistence = () => {
      if (!props.persistence || !mainCacheKey) return
      const payload: PersistencePayload = {
        empty: state.empty,
        finished: state.finished,
        currentPage: state.currentPage,
        totalSize: state.totalSize,
        error: state.error,
      }
      if (!config.value.singlePage) {
        payload.items = state.items
      }
      useCache<PersistencePayload>(mainCacheKey, getStorage()).set(payload)
    }

    const onScroll = () => {
      if (props.persistence && scrollCacheKey && !state.loading && typeof window !== 'undefined') {
        useCache<number>(scrollCacheKey, getStorage()).set(window.scrollY)
      }
    }

    onMounted(() => {
      if (typeof window !== 'undefined') {
        window.addEventListener('scroll', onScroll, { passive: true })
      }
      if (config.value.singlePage && config.value.autoLoad && !props.search) {
        loadMore(!props.persistence)
      }
      if (props.persistence && scrollCacheKey && state.items.length && typeof window !== 'undefined') {
        const scrollY = useCache<number>(scrollCacheKey, getStorage()).get(0) || 0
        if (scrollY > 0) {
          nextTick(() => window.scrollTo({ top: scrollY }))
        }
      }
    })

    onUnmounted(() => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('scroll', onScroll)
      }
    })

    const loadMore = async (refresh = false, isPullRefresh = false) => {
      const cfg = config.value

      if (refresh) {
        if (!isPullRefresh) {
          state.items = []
          state.finished = false
          state.empty = false
        }
        state.currentPage = 1
        state.error = false
        state.errorMessage = ''
        if (props.persistence) {
          if (mainCacheKey) useCache(mainCacheKey, getStorage()).remove()
          if (scrollCacheKey) useCache(scrollCacheKey, getStorage()).remove()
        }
      } else if (state.finished && !cfg.singlePage) {
        return
      }

      const currentPage = state.currentPage || 1
      const currentPageKey = cfg.requestKeys?.currentPage || 'page'
      const pageSizeKey = cfg.requestKeys?.pageSize || 'page_size'

      const params: Record<string, any> = {
        [currentPageKey]: currentPage,
        [pageSizeKey]: cfg.pageSize,
        ...props.extraData,
        ...state.searchParams,
      }

      if (isPullRefresh) {
        state.refreshLoading = true
      } else {
        state.loading = true
        state.searchLoading = true
      }

      try {
        let rawRes: any
        if (props.request && isFunction(props.request)) {
          rawRes = await props.request(params)
        } else {
          const method = cfg.method || 'get'
          const fetchData = method === 'get' ? { params } : params
          rawRes = await useFetch()[method](props.url, fetchData)
        }

        const normalized: PaginationResult = isFunction(cfg.afterFetched)
          ? cfg.afterFetched(rawRes)
          : defaultNormalizeResponse(rawRes)

        if (normalized.errorMessage) {
          state.error = true
          state.errorMessage = normalized.errorMessage
          savePersistence()
          emit('error', normalized.errorMessage)
          return
        }

        state.error = false
        state.errorMessage = ''
        state.items =
          cfg.singlePage || isPullRefresh
            ? normalized.items
            : [...state.items, ...normalized.items]
        state.currentPage = normalized.currentPage
        state.totalSize = normalized.totalSize
        state.empty = normalized.totalSize === 0 && state.items.length === 0
        state.finished =
          normalized.totalSize <= state.items.length || normalized.items.length === 0

        savePersistence()

        if (cfg.singlePage && !state.isFirstLoad) {
          if (scrollCacheKey) useCache<number>(scrollCacheKey, getStorage()).set(0)
          if (typeof window !== 'undefined') window.scrollTo({ top: 0 })
        }

        emit('loaded', {
          items: state.items,
          totalSize: state.totalSize,
          currentPage: state.currentPage,
        })
      } catch (err) {
        state.error = true
        state.errorMessage = cfg.errorText
        savePersistence()
        emit('error', err)
      } finally {
        nextTick(() => {
          state.isFirstLoad = false
          state.refreshLoading = false
          state.searchLoading = false
          state.loading = false
        })
      }
    }

    const onSearch = (searchData: Record<string, any> = {}) => {
      if (state.loading || state.refreshLoading || state.searchLoading) {
        Snackbar.warning('加载中，请稍后')
        return
      }

      const nextParams = { ...searchData }
      const isPersistence = !isUndefined(nextParams.persistence) && Boolean(nextParams.persistence)
      if ('persistence' in nextParams) {
        delete nextParams.persistence
      }

      state.searchParams = nextParams
      loadMore(!isPersistence)
    }

    const onImmediateCheck = () => {
      if (!config.value.autoLoad) return false
      if (state.isFirstLoad && props.persistence && state.items.length > 0) return false
      return true
    }

    const onLoad = () => {
      if (state.refreshLoading) return
      if (!state.isFirstLoad || (state.isFirstLoad && state.currentPage !== 1)) {
        state.currentPage += 1
      }
      loadMore(false)
    }

    const onPageChange = (current: number) => {
      state.currentPage = current
      loadMore(false)
    }

    const items = () => state.items || []
    const setItems = (nextItems: any[]) => {
      state.items = nextItems
    }
    const refresh = () => loadMore(true)

    const paginationState = computed(() =>
      pick(state, ['loading', 'finished', 'empty', 'error', 'currentPage', 'totalSize'])
    )

    expose({
      loadMore,
      refresh,
      items,
      setItems,
      getSearchRef: () => searchRef.value,
      pagination: paginationState,
    })

    const renderSearch = () => {
      if (!props.search) return null
      const searchNode = (
        <div class="en-pagination__search">
          <EnSearch
            ref={searchRef}
            persistence={props.persistence}
            {...props.search}
            onSearch={onSearch}
          />
        </div>
      )

      if (config.value.searchFixed) {
        const stickyProps = isPlainObject(config.value.searchFixed)
          ? (config.value.searchFixed as Record<string, any>)
          : {}
        return <VarSticky {...stickyProps}>{searchNode}</VarSticky>
      }
      return searchNode
    }

    const renderItems = () =>
      state.items.map((item, index) =>
        slots.renderItem ? slots.renderItem({ item, index }) : null
      )

    const renderBody = () => {
      const cfg = config.value

      return (
        <div class="en-pagination">
          {renderSearch()}
          {slots.prepend?.()}

          <div class="en-pagination__list">
            {state.empty ? (
              slots.empty ? (
                slots.empty()
              ) : (
                <VarResult type="empty" description={cfg.emptyText} />
              )
            ) : cfg.singlePage ? (
              <div class="en-pagination__single">
                {slots.default ? slots.default({ items: state.items }) : renderItems()}
                {state.totalSize > 0 && (
                  <div class="en-pagination__pager">
                    <VarPagination
                      current={state.currentPage}
                      size={cfg.pageSize}
                      total={state.totalSize}
                      onChange={onPageChange}
                      {...cfg.paginationProps}
                    />
                  </div>
                )}
              </div>
            ) : (
              <VarList
                loading={state.loading}
                onUpdate:loading={(v: boolean) => {
                  if (v && state.refreshLoading) return
                  state.loading = v
                }}
                error={state.error}
                onUpdate:error={(v: boolean) => (state.error = v)}
                immediateCheck={onImmediateCheck()}
                finished={state.finished}
                offset={cfg.offset}
                loadingText={cfg.loadingText}
                finishedText={cfg.finishText}
                errorText={state.errorMessage || cfg.errorText}
                onLoad={onLoad}
                {...cfg.listProps}
              >
                {slots.default ? slots.default({ items: state.items }) : renderItems()}
              </VarList>
            )}
          </div>

          {slots.append?.()}
        </div>
      )
    }

    return () => {
      const cfg = config.value
      if (cfg.pullRefresh) {
        const prProps = isPlainObject(cfg.pullRefresh)
          ? (cfg.pullRefresh as Record<string, any>)
          : {}
        return (
          <VarPullRefresh
            class="en-pagination__refresh"
            modelValue={state.refreshLoading}
            onUpdate:modelValue={(v: boolean) => (state.refreshLoading = v)}
            onRefresh={() => loadMore(true, true)}
            {...prProps}
          >
            {renderBody()}
          </VarPullRefresh>
        )
      }
      return renderBody()
    }
  },
})

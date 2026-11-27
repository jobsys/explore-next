import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios'
import { Snackbar } from '@varlet/ui'
import { getCurrentInstance, inject } from 'vue'
import { isObject, isString } from 'lodash-es'
import { EMPTY_CONFIG, EN_CONFIG } from '../provider/config'

export interface StatusCodeMap {
  STATE_CODE_SUCCESS: string
  STATE_CODE_FAIL: string
  STATE_CODE_NOT_FOUND: string
  STATE_CODE_INFO_NOT_COMPLETE: string
  STATE_CODE_NOT_ALLOWED: string
  [key: string]: string
}

export const STATUS: StatusCodeMap = {
  STATE_CODE_SUCCESS: 'SUCCESS',
  STATE_CODE_FAIL: 'FAIL',
  STATE_CODE_NOT_FOUND: 'NOT_FOUND',
  STATE_CODE_INFO_NOT_COMPLETE: 'INCOMPLETE',
  STATE_CODE_NOT_ALLOWED: 'NOT_ALLOWED',
}

export function _configStatus(status: Partial<StatusCodeMap>): void {
  Object.keys(status).forEach((key) => {
    const val = status[key]
    if (val !== undefined) {
      STATUS[key] = val
    }
  })
}

export interface FetcherState {
  loading: boolean
}

export interface UseFetchClient {
  get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T>
  post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>
  put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>
  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T>
  abort(): void
  loading(message?: string | Record<string, any>): UseFetchClient
}

function resolveNetworkProvider(): { client?: AxiosInstance } {
  if (!getCurrentInstance()) {
    return {}
  }
  const config = inject<Record<string, any>>(EN_CONFIG, EMPTY_CONFIG)
  return config?.network || {}
}

/**
 * 通用 AJAX 请求 hook，默认使用 axios 与 Varlet Snackbar，支持通过 EnProvider config.network.client 覆盖。
 */
export function useFetch(fetcher?: FetcherState, client?: AxiosInstance): UseFetchClient {
  const target: FetcherState = fetcher || { loading: false }
  const networkProvider = resolveNetworkProvider()
  const httpClient: AxiosInstance = client || networkProvider.client || axios
  const controller = new AbortController()
  let loadingHandle: { clear: () => void } | null = null

  target.loading = true

  const cleanup = () => {
    if (loadingHandle) {
      loadingHandle.clear()
      loadingHandle = null
    }
    target.loading = false
  }

  const withSignal = (config?: AxiosRequestConfig): AxiosRequestConfig => ({
    signal: controller.signal,
    ...config,
  })

  return {
    get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
      return httpClient
        .get<T, T>(url, withSignal(config))
        .finally(cleanup)
    },

    post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
      return httpClient
        .post<T, T>(url, data, withSignal(config))
        .finally(cleanup)
    },

    put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
      return httpClient
        .put<T, T>(url, data, withSignal(config))
        .finally(cleanup)
    },

    delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
      return httpClient
        .delete<T, T>(url, withSignal(config))
        .finally(cleanup)
    },

    abort() {
      controller.abort()
    },

    loading(message?: string | Record<string, any>) {
      if (isString(message)) {
        loadingHandle = Snackbar.loading({
          content: message || '加载中...',
          duration: 0,
          forbidClick: true,
        })
      } else if (isObject(message)) {
        loadingHandle = Snackbar.loading({
          duration: 0,
          forbidClick: true,
          ...message,
        })
      } else {
        loadingHandle = Snackbar.loading({
          content: '加载中...',
          duration: 0,
          forbidClick: true,
        })
      }
      return this
    },
  }
}

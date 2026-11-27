import { isNull, isUndefined } from 'lodash-es'

export interface CacheStorageLike {
  getItem(key: string): any
  setItem(key: string, value: any): void
  removeItem(key: string): void
}

export interface CacheOptions {
  /** 过期时间（毫秒），不传表示永不过期 */
  ttlMs?: number
}

interface CacheEnvelope<T> {
  value: T
  expiresAt?: number
}

const memoryStore: Record<string, any> = {}

const memoryStorage: CacheStorageLike = {
  getItem(key: string) {
    return memoryStore[key]
  },
  setItem(key: string, value: any) {
    memoryStore[key] = value
  },
  removeItem(key: string) {
    delete memoryStore[key]
  },
}

function isEnvelope(val: unknown): val is CacheEnvelope<any> {
  return Boolean(val && typeof val === 'object' && '__en_cache__' in val)
}

/**
 * 安全缓存 hook：默认内存存储，传入 localStorage/sessionStorage 时自动 JSON 序列化与容错解析，支持可选 TTL。
 */
export function useCache<T = any>(
  key: string,
  storage?: CacheStorageLike,
  options: CacheOptions = {}
) {
  const cacheSession = storage || memoryStorage
  const shouldSerialize = Boolean(storage)

  return {
    get(defaultValue?: T): T | undefined {
      const raw = cacheSession.getItem(key)
      if (isNull(raw) || isUndefined(raw)) {
        return defaultValue
      }

      let parsed: any = raw
      if (shouldSerialize && typeof raw === 'string') {
        try {
          parsed = JSON.parse(raw)
        } catch {
          return defaultValue
        }
      }

      if (isEnvelope(parsed)) {
        if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
          cacheSession.removeItem(key)
          return defaultValue
        }
        return parsed.value as T
      }

      return parsed as T
    },

    set(value: T): void {
      const payload = options.ttlMs
        ? { __en_cache__: true, value, expiresAt: Date.now() + options.ttlMs }
        : value
      cacheSession.setItem(key, shouldSerialize ? JSON.stringify(payload) : payload)
    },

    remove(): void {
      cacheSession.removeItem(key)
    },
  }
}

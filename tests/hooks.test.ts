import { describe, expect, it, vi } from 'vitest'
import {
  useCache,
  useDateFormat,
  useDayjs,
  useFindLabelsFromPath,
  useFindParentLabels,
  useFormFormat,
  useRegexRule,
  useSm3,
  useSm4Decrypt,
  useSm4Encrypt,
  useTimestampFormat,
} from '../src/hooks'
import { checkAuth, setDefaultPermissions } from '../src/directives'

describe('cipher hooks (sm-crypto-v2)', () => {
  it('computes sm3 hash and round-trips sm4 encrypt/decrypt', () => {
    const hash = useSm3('hello-explore-next')
    expect(hash).toHaveLength(64)

    const key = '0123456789abcdeffedcba9876543210'
    const plain = 'uni-affair-secret-2026'
    const cipher = useSm4Encrypt(plain, key)
    expect(cipher).not.toBe(plain)

    const decrypted = useSm4Decrypt(cipher, key)
    expect(decrypted).toBe(plain)
  })
})

describe('cache hook', () => {
  it('handles memory cache, corrupted JSON resilience, and TTL expiry', () => {
    const mem = useCache<number>('k1')
    expect(mem.get(42)).toBe(42)
    mem.set(100)
    expect(mem.get(42)).toBe(100)
    mem.remove()
    expect(mem.get(42)).toBe(42)

    const fakeStorage = {
      data: { bad: '{not-valid-json' } as Record<string, string>,
      getItem(k: string) {
        return this.data[k] ?? null
      },
      setItem(k: string, v: string) {
        this.data[k] = v
      },
      removeItem(k: string) {
        delete this.data[k]
      },
    }

    const badCache = useCache('bad', fakeStorage)
    expect(badCache.get('fallback')).toBe('fallback')

    vi.useFakeTimers()
    const ttlCache = useCache('ttl', fakeStorage, { ttlMs: 1000 })
    ttlCache.set({ ok: true })
    expect(ttlCache.get()).toEqual({ ok: true })
    vi.advanceTimersByTime(1500)
    expect(ttlCache.get('expired')).toBe('expired')
    vi.useRealTimers()
  })
})

describe('datetime, regex, form, tree & auth directive', () => {
  it('formats 10-digit seconds timestamps properly', () => {
    const d = useDayjs(1700000000)
    expect(d.year()).toBe(2023)
    expect(useDateFormat(d, 'YYYY-MM-DD')).toMatch(/^2023-11-/)
    expect(useTimestampFormat(1700000000, 'YYYY')).toBe('2023')
  })

  it('produces Varlet-compatible validator functions and exposes .pattern', () => {
    const phoneRule = useRegexRule('phone')
    expect(phoneRule('')).toBe(true)
    expect(phoneRule('13800138000')).toBe(true)
    expect(phoneRule('12345')).toBe('请填写正确的手机号码')
    expect(phoneRule.pattern).toBeInstanceOf(RegExp)
  })

  it('formats form dates, booleans, and attachments without mutating input', () => {
    const input = {
      created: useDayjs('2026-01-02 10:00:00', 'YYYY-MM-DD HH:mm:ss'),
      enabled: true,
      file: { _type: 'file', path: '/uploads/a.png' },
    }
    const formatted = useFormFormat(input, {
      date: 'YYYY-MM-DD',
      boolean: true,
      attachment: 'path',
    })
    expect(formatted).toEqual({
      created: '2026-01-02',
      enabled: 1,
      file: '/uploads/a.png',
    })
    expect(input.enabled).toBe(true)
  })

  it('finds labels from nested option tree', () => {
    const tree = [
      {
        value: 'gd',
        text: '广东省',
        children: [{ value: 'gz', text: '广州市' }],
      },
    ]
    expect(useFindLabelsFromPath(tree, ['gd', 'gz'])).toEqual(['广东省', '广州市'])
    expect(useFindParentLabels(tree, 'gz')).toEqual(['广东省', '广州市'])
  })

  it('checks permissions with auth directive helper', () => {
    setDefaultPermissions(['user.view', 'user.edit'])
    expect(checkAuth('user.view')).toBe(true)
    expect(checkAuth([['user.view', 'user.delete']], 'all')).toBe(false)
    expect(checkAuth([['user.view', 'user.delete']], 'any')).toBe(true)
    expect(checkAuth([['user.delete']], 'none')).toBe(true)
    expect(checkAuth([['user.view', 'user.delete'], ['user.delete']], 'all')).toBe(false)
    expect(checkAuth([['user.view', 'user.delete'], ['user.delete']], 'any')).toBe(true)
  })
})

import { computed, inject, type ComputedRef } from 'vue'
import { isPlainObject } from 'lodash-es'

/**
 * 全局配置覆盖包的注入 key。
 * 使用 Symbol.for 跨入口/chunk 共享，避免独立 subpaths（如 hooks）拿不到同一份注入。
 */
export const EN_CONFIG = Symbol.for('jobsys-explore-next.config')

/** 空配置，作为 inject 的默认值 */
export const EMPTY_CONFIG: Readonly<Record<string, Record<string, any>>> = Object.freeze({})

/**
 * 递归合并配置：普通对象递归合并，数组/函数/null/标量整体替换，undefined 忽略。
 * 不修改 base 与 input。
 */
export function mergeConfig<T extends Record<string, any>>(
  base: T = {} as T,
  input: Record<string, any> = {}
): T {
  if (!isPlainObject(base) || !isPlainObject(input)) {
    return (input === undefined ? base : input) as T
  }

  const result: Record<string, any> = { ...base }
  for (const key of Object.keys(input)) {
    const next = input[key]
    if (next === undefined) {
      continue
    }
    result[key] =
      isPlainObject(next) && isPlainObject(base[key]) ? mergeConfig(base[key], next) : next
  }
  return result as T
}

/**
 * 按三层优先级解析组件最终配置：
 * 组件 defaults (config.ts) < EnProvider config[namespace] < 组件实例 props (非 undefined)
 *
 * 注意：允许全局覆盖的 prop 在 props.ts 中必须声明 `default: undefined`。
 */
export function useComponentConfig<T extends Record<string, any>>(
  namespace: string,
  defaults: T,
  props: Record<string, any>
): ComputedRef<T> {
  const providerConfig = inject<Record<string, Record<string, any>>>(EN_CONFIG, EMPTY_CONFIG)

  return computed(() => {
    const nsConfig = providerConfig?.[namespace]
    const base = mergeConfig(defaults, isPlainObject(nsConfig) ? nsConfig : {})
    const resolved: Record<string, any> = { ...base }

    for (const key of Object.keys(props)) {
      const instanceVal = props[key]
      if (instanceVal !== undefined) {
        resolved[key] =
          isPlainObject(instanceVal) && isPlainObject(base[key])
            ? mergeConfig(base[key], instanceVal)
            : instanceVal
      }
    }

    return resolved as T
  })
}

import { find, flatMapDeep, reduce } from 'lodash-es'

export interface OptionAdapter {
  value: string
  label: string
  children?: string
}

const DEFAULT_ADAPTER: Required<OptionAdapter> = {
  value: 'value',
  label: 'text',
  children: 'children',
}

function resolveAdapter(adapter?: Partial<OptionAdapter>): Required<OptionAdapter> {
  return { ...DEFAULT_ADAPTER, ...adapter }
}

/**
 * 从平铺 options 中根据 value 获取 text
 */
export function useTextFromOptionsValue<T extends Record<string, any>>(
  value: unknown,
  options?: T[] | null,
  adapter?: Partial<OptionAdapter>
): string {
  if (!options?.length) {
    return ''
  }
  const { value: valKey, label: labelKey } = resolveAdapter(adapter)
  const option = options.find((item) => item[valKey] === value)
  return option ? String(option[labelKey] ?? '') : ''
}

/**
 * 从嵌套 options 中根据 values 收集所有匹配节点的 text
 */
export function useFindTextsInValues<T extends Record<string, any>>(
  options: T[],
  values: unknown[],
  adapter?: Partial<OptionAdapter>
): any[] {
  const { value: valKey, label: labelKey, children: childrenKey } = resolveAdapter(adapter)
  const labels: any[] = []

  const recursiveSearch = (node: T) => {
    if (values.includes(node[valKey])) {
      labels.push(node[labelKey])
    }
    const children = node[childrenKey]
    if (Array.isArray(children) && children.length) {
      children.forEach(recursiveSearch)
    }
  }

  options.forEach(recursiveSearch)
  return labels
}

/**
 * 从嵌套 options 中根据 value 路径获取 label 路径
 */
export function useFindLabelsFromPath<T extends Record<string, any>>(
  options: T[],
  path: unknown[],
  adapter?: Partial<OptionAdapter>
): any[] {
  const { value: valKey, label: labelKey, children: childrenKey } = resolveAdapter(adapter)
  const labels: any[] = []

  reduce<unknown, T[] | undefined>(
    path,
    (acc, value) => {
      if (!acc) return undefined
      const item = find(acc, { [valKey]: value } as any) as T | undefined
      if (item) {
        labels.push(item[labelKey])
        return item[childrenKey]
      }
      return undefined
    },
    options
  )

  return labels
}

export const useFindTextsFromPath = useFindLabelsFromPath

/**
 * 从嵌套 options 中递归查找指定 value 的节点
 */
export function useFindOptionByValue<T extends Record<string, any>>(
  options: T[],
  value: unknown,
  adapter?: Partial<OptionAdapter>
): T | null {
  const { value: valKey, children: childrenKey } = resolveAdapter(adapter)

  for (const option of options) {
    if (option[valKey] === value) {
      return option
    }
    const children = option[childrenKey]
    if (Array.isArray(children) && children.length) {
      const found = useFindOptionByValue(children, value, adapter)
      if (found) {
        return found
      }
    }
  }
  return null
}

/**
 * 从嵌套对象中递归提取指定属性
 */
export function useFindPropertyRecursive(
  item: Record<string, any> | null | undefined,
  propertyKey: string,
  nestedKey: string
): any[] {
  if (!item) return []
  return flatMapDeep(item, (value, key) => {
    if (key === propertyKey) {
      return value
    }
    if (key === nestedKey && value && typeof value === 'object') {
      return useFindPropertyRecursive(value, propertyKey, nestedKey)
    }
    return []
  })
}

/**
 * 从嵌套 options 中根据叶子 value 向上回溯整条路径的 label 或 value
 */
function findParentPath<T extends Record<string, any>>(
  options: T[],
  value: unknown,
  adapter: Required<OptionAdapter>,
  pickField: 'label' | 'value',
  result: any[] = []
): any[] {
  const { value: valKey, label: labelKey, children: childrenKey } = adapter
  const targetKey = pickField === 'label' ? labelKey : valKey

  for (const option of options) {
    if (option[valKey] === value) {
      result.unshift(option[targetKey])
      break
    }
    const children = option[childrenKey]
    if (Array.isArray(children) && children.length) {
      const childResult = findParentPath(children, value, adapter, pickField, result)
      if (childResult.length > 0) {
        result.unshift(option[targetKey])
        break
      }
    }
  }
  return result
}

export function useFindParentLabels<T extends Record<string, any>>(
  options: T[],
  value: unknown,
  adapter?: Partial<OptionAdapter>
): any[] {
  return findParentPath(options, value, resolveAdapter(adapter), 'label')
}

export function useFindParentValues<T extends Record<string, any>>(
  options: T[],
  value: unknown,
  adapter?: Partial<OptionAdapter>
): any[] {
  return findParentPath(options, value, resolveAdapter(adapter), 'value')
}

import { isArray, isDate, isFunction, isUndefined } from 'lodash-es'
import { isDayjs } from 'dayjs'
import { useAddressFullCode } from './addressUtils'
import type { EnFormItemConfig, EnFormRule, EnOptionItem } from './types'
import type { EnUploaderConfig } from '../uploader/config'

export function initItemDefaultValue(
  item: EnFormItemConfig,
  existingData: Record<string, any> | false,
  submitForm: Record<string, any>,
  provider: { uploaderConfig?: Partial<EnUploaderConfig> } = {}
): any {
  let value: any = ''
  const { uploaderConfig } = provider

  if (existingData && !isUndefined(existingData[item.key])) {
    value = existingData[item.key]
  } else if (!isUndefined(item.defaultValue)) {
    value = isFunction(item.defaultValue) ? item.defaultValue(submitForm) : item.defaultValue
  }

  if (item.init && isFunction(item.init)) {
    value = item.init({ submitForm, value, existingData })
  }

  const type = item.type?.toLowerCase()
  if (type === 'number' || type === 'rate') {
    value = value || value === 0 ? Number(value) : null
  } else if (type === 'slider') {
    value = item.defaultProps?.range ? value || [0, 100] : value ? Number(value) : 0
  } else if (type === 'switch') {
    value = value === 'true' || value === 1 || value === '1' || value === true
  } else if (type === 'date' || type === 'datetime') {
    value = isDate(value) || isDayjs(value) || (typeof value === 'string' && value) ? value : null
  } else if (type === 'checkbox' || type === 'group' || type === 'cascade') {
    value = value || []
  } else if (type === 'address') {
    value = value || []
    if (!isArray(value)) {
      value = useAddressFullCode(value)
    }
  } else if (type === 'uploader') {
    if (item.defaultProps?.maxNum && item.defaultProps.maxNum > 1) {
      value = value || []
    } else {
      const pathKey = uploaderConfig?.defaultFileItem?.path || 'path'
      const urlKey = uploaderConfig?.defaultFileItem?.url || 'url'
      value = value || {
        [pathKey]: '',
        [urlKey]: '',
      }
    }
  } else if (type === 'matrix-radio' || type === 'matrix-scale' || type === 'matrix-checkbox') {
    value = value || {}
  } else if (type === 'computed') {
    value = value ?? null
  }

  return value
}

export function normalizeOptions(
  options?: EnOptionItem[] | string[] | number[] | ((...args: any[]) => any[])
): EnOptionItem[] {
  const list = isFunction(options) ? options() : options
  if (!Array.isArray(list)) return []

  return list.map((opt: any) => {
    if (typeof opt === 'string' || typeof opt === 'number') {
      return { text: String(opt), label: String(opt), value: opt }
    }
    return {
      ...opt,
      text: opt.text ?? opt.label ?? String(opt.value ?? ''),
      label: opt.label ?? opt.text ?? String(opt.value ?? ''),
      children: opt.children ? normalizeOptions(opt.children) : undefined,
    }
  })
}

function isEmptyValue(val: unknown): boolean {
  if (val === undefined || val === null || val === '') return true
  if (Array.isArray(val)) return val.length === 0
  return false
}

/**
 * 将 Vant 风格校验规则对象与 Varlet 函数式规则统一转为 Varlet Rules 数组。
 */
export function normalizeRules(
  rules: EnFormRule[] = [],
  required = false,
  title = '',
  isPicker = false
): Array<(val: any) => true | string | Promise<true | string>> {
  const result: Array<(val: any) => true | string | Promise<true | string>> = []

  if (required) {
    const reqMsg = isPicker ? `请选择${title}` : `请填写${title}`
    result.push((val: any) => (!isEmptyValue(val) ? true : reqMsg))
  }

  for (const rule of rules) {
    if (typeof rule === 'function') {
      result.push(async (val: any) => {
        const res = await rule(val)
        return res === true ? true : typeof res === 'string' ? res : '校验失败'
      })
      continue
    }

    if (rule && typeof rule === 'object') {
      if (rule.required) {
        const msg = rule.message || (isPicker ? `请选择${title}` : `请填写${title}`)
        result.push((val: any) => (!isEmptyValue(val) ? true : msg))
      }
      if (rule.pattern) {
        const regex = rule.pattern instanceof RegExp ? rule.pattern : new RegExp(rule.pattern)
        const msg = rule.message || '格式不正确'
        result.push((val: any) => (isEmptyValue(val) || regex.test(String(val)) ? true : msg))
      }
      if (typeof rule.validator === 'function') {
        const validator = rule.validator
        result.push(async (val: any) => {
          const res = await validator(val)
          if (res === true || res === undefined) return true
          return typeof res === 'string' ? res : rule.message || '校验失败'
        })
      }
    }
  }

  return result
}

import { cloneDeep, isArray, isBoolean, isDate, isFunction, isObject, isString, isUndefined } from 'lodash-es'
import { Snackbar } from '@varlet/ui'
import dayjs, { type Dayjs } from 'dayjs'
import { STATUS } from './network'

export interface HiddenFormOptions {
  url: string
  data: Record<string, any>
  method?: string
  csrfToken?: string
}

export function useHiddenForm(options: HiddenFormOptions): HTMLFormElement {
  const { url, data, csrfToken } = options
  const method = options.method || 'post'

  const form = document.createElement('form')
  form.action = url
  form.method = method
  form.target = '_blank'
  form.style.display = 'none'

  Object.keys(data).forEach((key) => {
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = key
    input.value = String(data[key] ?? '')
    form.appendChild(input)
  })

  if (!csrfToken) {
    const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = '_token'
    input.value = token
    form.appendChild(input)
  }

  document.body.appendChild(form)
  return form
}

export interface ApiResponse<T = any> {
  status: string | number
  result?: T
}

export type StatusHandler = string | (() => void)

export function useProcessStatus(res: ApiResponse, ops: Record<string, StatusHandler>): void {
  const { status } = res
  const msg = res.result
  const predefined: Record<string, string> = {
    default: '请求失败, 请检查数据并重试',
    [STATUS.STATE_CODE_FAIL]: '系统错误，请稍候再试',
    [STATUS.STATE_CODE_NOT_FOUND]: '请求的内容不存在',
    [STATUS.STATE_CODE_INFO_NOT_COMPLETE]: '信息不完整',
    [STATUS.STATE_CODE_NOT_ALLOWED]: '没有权限',
  }

  const special: Record<string, string> = {
    [STATUS.STATE_CODE_SUCCESS]: 'success',
  }

  const key = String(status)
  const op = ops[key] || ops[special[key]] || predefined[key] || predefined.default

  if (isString(op)) {
    if (status === STATUS.STATE_CODE_SUCCESS) {
      Snackbar.success(op)
    } else {
      Snackbar.error(isString(msg) && msg ? msg : op)
    }
  } else if (isFunction(op)) {
    op()
  }
}

export function useProcessStatusSuccess(res: ApiResponse, success: StatusHandler): void {
  useProcessStatus(res, { success })
}

export function useFormFail(e: any): void {
  if (e && Array.isArray(e.errorFields)) {
    e.errorFields.forEach((item: { errors?: string[] }) => {
      Snackbar.error((item.errors || []).join(' ') || '请检查填写项')
    })
  } else if (Array.isArray(e)) {
    const firstMsg = e.find((msg) => isString(msg) && msg)
    Snackbar.error(firstMsg || '请检查填写项')
  } else if (!(e && e.response)) {
    Snackbar.error('请检查填写项')
  } else {
    Snackbar.error('网络异常')
  }
}

export interface FormFormatOptions {
  date?: boolean | string | ((date: Dayjs) => any)
  boolean?: boolean | [any, any]
  attachment?: string | ((file: Record<string, any>) => any)
}

export function useFormFormat<T extends Record<string, any>>(
  form: T,
  format: FormFormatOptions = {}
): T {
  const newForm = cloneDeep(form)

  const formatter = (obj: Record<string, any>): any => {
    for (const key of Object.keys(obj)) {
      const val = obj[key]
      let date: Dayjs | null = null

      if (dayjs.isDayjs(val)) {
        date = val
      } else if (isDate(val)) {
        date = dayjs(val)
      }

      if (date && format.date) {
        if (isString(format.date)) {
          obj[key] = date.format(format.date)
        } else if (isFunction(format.date)) {
          obj[key] = format.date(date)
        } else {
          obj[key] = date.unix()
        }
        continue
      }

      if (isBoolean(val) && format.boolean) {
        if (format.boolean === true) {
          obj[key] = val ? 1 : 0
        } else if (Array.isArray(format.boolean)) {
          obj[key] = val ? (format.boolean[0] ?? 1) : (format.boolean[1] ?? 0)
        }
        continue
      }

      if (format.attachment && isObject(val) && (val as any)._type === 'file') {
        const checker = format.attachment
        if (isString(checker) && !isUndefined((val as any)[checker])) {
          obj[key] = (val as any)[checker]
          continue
        }
        if (isFunction(checker)) {
          obj[key] = checker(val as Record<string, any>)
          continue
        }
      }

      if (isArray(val)) {
        obj[key] = formatter(val)
      }
    }

    return obj
  }

  return formatter(newForm)
}

import dayjs, { type ConfigType, type Dayjs } from 'dayjs'
import { isString } from 'lodash-es'

/**
 * 根据格式创建 Dayjs 对象，自动兼容 10 位秒级时间戳
 */
export function useDayjs(date?: ConfigType, format?: string): Dayjs {
  let target: ConfigType = date
  if (
    target !== undefined &&
    target !== null &&
    (/^\d+$/.test(String(target)) || /^-\d+$/.test(String(target))) &&
    String(target).length <= 10
  ) {
    target = parseInt(`${target}000`, 10)
  }
  return format ? dayjs(target, format) : dayjs(target)
}

/**
 * 格式化日期
 */
export function useDateFormat(date?: Dayjs | Date | string | number | null, format?: string): string {
  if (!date && date !== 0) {
    return ''
  }
  const d = dayjs.isDayjs(date) ? date : dayjs(date)
  return d.format(format || 'YYYY-MM-DD HH:mm')
}

/**
 * 获取日期的 Unix 时间戳（秒）
 */
export function useDateUnix(date?: Dayjs | Date | string | number | null): number | '' {
  if (!date && date !== 0) {
    return ''
  }
  const d = dayjs.isDayjs(date) ? date : dayjs(date)
  return d.unix()
}

/**
 * 根据时间戳格式化日期（兼容秒级和毫秒级）
 */
export function useTimestampFormat(timestamp?: number | string | null, format?: string): string {
  if (!timestamp && timestamp !== 0) {
    return ''
  }
  let ts = isString(timestamp) ? parseInt(timestamp, 10) : Number(timestamp)
  if (!ts || Number.isNaN(ts)) {
    return ''
  }
  if (ts < 9999999999) {
    ts *= 1000
  }
  return useDateFormat(new Date(ts), format)
}

import { isArray } from 'lodash-es'
import { useFindTextsFromPath } from '../hooks'
import localAddressData from './addressData'

export const addressData = localAddressData

/**
 * 根据地址编码获取完整的省市区编码路径
 */
export function useAddressFullCode(code: string | number, level?: 1 | 2 | 3): string[] {
  const str = String(code ?? '')
  if (str.length !== 6) {
    return []
  }

  let targetLevel = level
  if (!targetLevel) {
    if (str.endsWith('0000')) targetLevel = 1
    else if (str.endsWith('00')) targetLevel = 2
    else targetLevel = 3
  }

  if (targetLevel === 1) return [`${str.slice(0, 2)}0000`]
  if (targetLevel === 2) return [`${str.slice(0, 2)}0000`, `${str.slice(0, 4)}00`]
  return [`${str.slice(0, 2)}0000`, `${str.slice(0, 4)}00`, str]
}

/**
 * 根据地址编码获取完整的省市区名称
 */
export function useAddressNameFormCode(
  code: string | number | string[],
  level?: 1 | 2 | 3
): string[] {
  const path = isArray(code) ? code : useAddressFullCode(code, level)
  return useFindTextsFromPath(localAddressData as any[], path, {
    value: 'code',
    label: 'name',
    children: 'children',
  })
}

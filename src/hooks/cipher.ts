import { sm2, sm3, sm4 } from 'sm-crypto-v2'

/**
 * 国密 SM2 加密
 */
export function useSm2Encrypt(msg: string, publicKey: string, cipherMode?: 0 | 1): string {
  return sm2.doEncrypt(msg, publicKey, cipherMode)
}

/**
 * 国密 SM3 杂凑
 */
export function useSm3(msg: string | Uint8Array, options?: Parameters<typeof sm3>[1]): string {
  return sm3(msg, options)
}

/**
 * 国密 SM4 加密
 */
export function useSm4Encrypt(
  msg: string,
  key: string,
  options?: Parameters<typeof sm4.encrypt>[2]
): string {
  return sm4.encrypt(msg, key, options)
}

/**
 * 国密 SM4 解密（修复 explore-ui 中误调 sm4.encrypt 的历史 bug）
 */
export function useSm4Decrypt(
  encryptData: string,
  key: string,
  options?: Parameters<typeof sm4.decrypt>[2]
): string {
  return sm4.decrypt(encryptData, key, options)
}

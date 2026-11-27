export interface RegexRuleOptions {
  message?: string
  mode?: string
  version?: string
  strict?: string
  en?: boolean
  english?: boolean
}

export interface RegexValidator {
  (value: unknown): true | string
  pattern?: RegExp
  message: string
}

/**
 * 生成兼顾 Varlet 函数式校验与 `{ pattern, message }` 对象的校验规则。
 * 空值（undefined / null / ''）默认放行，交由 required 规则处理。
 */
export function useRegexRule(type: string, options: RegexRuleOptions = {}): RegexValidator {
  let pattern: RegExp | undefined
  let message = options.message || ''

  switch (type) {
    case 'email':
      pattern =
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      message = message || '请填写正确的邮箱地址'
      break
    case 'phone':
      if (options.mode === 'strict') {
        pattern =
          /^(?:(?:\+|00)86)?1(?:(?:3[\d])|(?:4[5-7|9])|(?:5[0-3|5-9])|(?:6[5-7])|(?:7[0-8])|(?:8[\d])|(?:9[1|8|9]))\d{8}$/
      } else {
        pattern = /^(?:(?:\+|00)86)?1[3-9]\d{9}$/
      }
      message = message || '请填写正确的手机号码'
      break
    case 'tel':
    case 'telephone':
      if (options.mode === 'strict' || options.strict === 'strict') {
        pattern = /^\d{3}-\d{8}$|^\d{4}-\d{7,8}$/
      } else {
        pattern = /^(?:\d{3}-)?\d{8}$|^(?:\d{4}-)?\d{7,8}$/
      }
      message = message || '请填写正确的座机号码'
      break
    case 'ID':
    case 'id': {
      const mode = options.mode?.toLowerCase()
      if (!mode || ['china', 'cn'].includes(mode)) {
        const ver = options.version?.toLowerCase()
        if (ver === 'v1') {
          pattern = /^[1-9]\d{7}(?:0\d|10|11|12)(?:0[1-9]|[1-2][\d]|30|31)\d{3}$/
        } else if (ver === 'v2') {
          pattern =
            /^[1-9]\d{5}(?:18|19|20)\d{2}(?:0[1-9]|10|11|12)(?:0[1-9]|[1-2]\d|30|31)\d{3}[\dXx]$/
        } else {
          pattern =
            /(^\d{8}(0\d|10|11|12)([0-2]\d|30|31)\d{3}$)|(^\d{6}(18|19|20)\d{2}(0[1-9]|10|11|12)([0-2]\d|30|31)\d{3}(\d|X|x)$)/
        }
      } else if (['hk', 'hongkong', 'xg', 'xianggang', 'macau', 'macao', 'mo', 'aomen', 'am'].includes(mode)) {
        pattern = /^[a-zA-Z]\d{6}\([\dA]\)$/
      } else if (['taiwan', 'tw'].includes(mode)) {
        pattern = /^[a-zA-Z][0-9]{9}$/
      }
      message = message || '请填写正确的证件号码'
      break
    }
    case 'passport':
      pattern =
        /(^[EeKkGgDdSsPpHh]\d{8}$)|(^(([Ee][a-fA-F])|([DdSsPp][Ee])|([Kk][Jj])|([Mm][Aa])|(1[45]))\d{7}$)/
      message = message || '请填写正确的护照号码'
      break
    case 'credit-code':
    case 'uscc':
      pattern = /^[0-9A-HJ-NPQRTUWXY]{2}\d{6}[0-9A-HJ-NPQRTUWXY]{10}$/
      message = message || '请填写正确的统一社会信用代码'
      break
    case 'bank-account':
    case 'bank':
      pattern = /^[1-9]\d{9,29}$/
      message = message || '请填写正确的银行账号'
      break
    case 'url':
      if (options.mode === 'image') {
        pattern = /^https?:\/\/(.+\/)+.+(\.(gif|png|jpg|jpeg|webp|svg|psd|bmp|tif))$/i
      } else if (options.mode === 'video') {
        pattern = /^https?:\/\/(.+\/)+.+(\.(swf|avi|flv|mpg|rm|mov|wav|asf|3gp|mkv|rmvb|mp4))$/i
      } else {
        pattern = /^(((ht|f)tps?):\/\/)?[\w-]+(\.[\w-]+)+([\w.,@?^=%&:/~+#-]*[\w@?^=%&/~+#-])?$/
      }
      message = message || '请填写正确的链接'
      break
    case 'currency':
    case 'money':
      pattern =
        options.mode === 'positive'
          ? /^\d+(,\d{3})*(\.\d{1,2})?$/
          : /^-?\d+(,\d{3})*(\.\d{1,2})?$/
      message = message || '请填写正确的货币金额'
      break
    case 'chinese':
      pattern = /^[\u4e00-\u9fa5\u3400-\u4db5]+$/
      message = message || '请填写中文字符'
      break
    case 'name':
      pattern =
        options.en || options.english
          ? /(^[a-zA-Z]{1}[a-zA-Z\s]{0,20}[a-zA-Z]{1}$)/
          : /^(?:[\u4e00-\u9fa5·]{2,16})$/
      message = message || '请填写正确的姓名'
      break
    case 'decimal':
      pattern = /^\d+\.\d+$/
      message = message || '请填写正确的小数'
      break
    case 'number':
      pattern = /^\d+$/
      message = message || '请填写正确的数字'
      break
    case 'date':
      pattern = /^\d{4}(-)(1[0-2]|0?\d)\1([0-2]\d|\d|30|31)$/
      message = message || '请填写正确的日期'
      break
    case 'time':
      pattern =
        options.mode === '12'
          ? /^(?:1[0-2]|0?[1-9]):[0-5]\d:[0-5]\d$/
          : /^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/
      message = message || '请填写正确的时间'
      break
    case 'car':
    case 'plate-number':
    case 'car-number':
      if (options.mode === 'green' || options.mode === 'newEnergy') {
        pattern =
          /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领]{1}[A-HJ-NP-Z]{1}(([0-9]{5}[DF])|([DF][A-HJ-NP-Z0-9][0-9]{4}))$/
      } else if (options.mode === 'notNewEnergy') {
        pattern =
          /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领]{1}[A-HJ-NP-Z]{1}[A-HJ-NP-Z0-9]{4}[A-HJ-NP-Z0-9挂学警港澳]{1}$/
      } else {
        pattern =
          /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领]{1}[A-HJ-NP-Z]{1}(?:(([0-9]{5}[DF])|([DF][A-HJ-NP-Z0-9][0-9]{4}))|[A-HJ-NP-Z0-9]{4}[A-HJ-NP-Z0-9挂学警港澳]{1})$/
      }
      message = message || '请填写正确的车牌号'
      break
    case 'version':
      pattern = /^\d+(?:\.\d+){2}$/
      message = message || '请填写正确的版本号'
      break
    case 'ip':
    case 'IP':
      if (options.mode === 'v6' || options.mode === 'ipv6') {
        pattern =
          /^(?:(?:[0-9A-Fa-f]{1,4}:){7}[0-9A-Fa-f]{1,4}|(?:[0-9A-Fa-f]{1,4}:){1,7}:|::(?:[0-9A-Fa-f]{1,4}:){0,6}[0-9A-Fa-f]{1,4})$/i
      } else {
        pattern =
          /^((\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])\.){3}(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])(?::(?:[0-9]|[1-9][0-9]{1,3}|[1-5][0-9]{4}|6[0-4][0-9]{3}|65[0-4][0-9]{2}|655[0-2][0-9]|6553[0-5]))?$/
      }
      message = message || '请填写正确的IP地址'
      break
    case 'alpha-numeric':
    case 'numeric-alpha':
      pattern =
        options.mode === 'strict' ? /^(?=.*[a-zA-Z])(?=.*\d).+$/ : /^[A-Za-z0-9]+$/
      message = message || '请填写字母与数字的组合'
      break
    case 'username':
      pattern = /^[a-zA-Z0-9_-]{4,16}$/
      message = message || '请填写正确的用户名'
      break
    case 'password':
      pattern = /^\S*(?=\S{6,})(?=\S*\d)(?=\S*[A-Z])(?=\S*[a-z])(?=\S*[!@#$%^&*? ])\S*$/
      message = message || '密码必须包含大小写字母、数字和特殊字符，不少于6位'
      break
    case 'zip':
      pattern = /^(0[1-7]|1[0-356]|2[0-7]|3[0-6]|4[0-7]|5[1-7]|6[1-7]|7[0-5]|8[013-6])\d{4}$/
      message = message || '请填写正确的邮政编码'
      break
  }

  const validator = ((value: unknown): true | string => {
    if (value === undefined || value === null || value === '') {
      return true
    }
    if (!pattern) {
      return true
    }
    return pattern.test(String(value)) ? true : message
  }) as RegexValidator

  validator.pattern = pattern
  validator.message = message

  return validator
}

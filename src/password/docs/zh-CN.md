# EnPassword 密码强度输入

基于 Varlet `Input` 封装的移动端密码输入框，内置 4 级密码强度指示条（数字、小写、大写、特殊符号）、明密文切换与 `strengthRules` 策略提示，支持 `EnProvider` 全局配置覆盖。

### 引入

```js
import { EnPassword } from 'jobsys-explore-next'
```

### 基础用法

```html
<en-password v-model="password" :min="8" />
```

<!-- API:START -->

## API

### Props

| 参数 | 说明 | 类型 | 默认值 | 支持全局覆盖 |
| --- | --- | --- | --- | --- |
| `modelValue` | 绑定密码值 | _String_ | - | 否 |
| `disabled` | 是否禁用 | _Boolean_ | - | 否 |
| `readonly` | 是否只读 | _Boolean_ | - | 否 |
| `min` | 最小长度 | _Number_ | `6` | 是 |
| `max` | 最大长度 | _Number_ | `32` | 是 |
| `strengthRules` | 强度与字符组合策略 | _PasswordStrengthRules_ | `{     require: ['digit', 'lower', 'upper', 'symbol'],   }` | 是 |
| `placeholder` | 占位提示文案 | _String_ | `'请输入密码'` | 是 |
| `variant` | 输入框风格 | _Variant_ | `'outlined'` | 是 |
| `clearable` | 是否允许一键清除 | _boolean \| undefined_ | `true` | 是 |

### EnProvider 全局配置 (`password`)

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `min` | `6` | 最小密码长度 |
| `max` | `32` | 最大密码长度 |
| `strengthRules` | `{     require: ['digit', 'lower', 'upper', 'symbol'],   }` | 强度与字符组合策略 |
| `placeholder` | `'请输入密码'` | 输入框占位提示 |
| `variant` | `'outlined'` | VarInput 风格 |
| `clearable` | `true` | 是否显示清除图标 |

<!-- API:END -->

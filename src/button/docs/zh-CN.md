# EnButton 按钮

基于 Varlet Button 封装的 Material Design 3 按钮组件，内置 `fetcher.loading` 防重复提交联动与 `EnProvider` 全局配置覆盖。

### 引入

```js
import { EnButton } from 'jobsys-explore-next'
```

### 基础用法

```html
<en-button type="primary" text="提交" />
```

### 联动 useFetch

```html
<en-button type="primary" :fetcher="fetcher" @click="onSubmit">保存</en-button>
```

<!-- API:START -->

## API

### Props

| 参数 | 说明 | 类型 | 默认值 | 支持全局覆盖 |
| --- | --- | --- | --- | --- |
| `type` | 按钮类型 | _ButtonProps['type']_ | `'default'` | 是 |
| `size` | 按钮尺寸 | _ButtonProps['size']_ | `'normal'` | 是 |
| `disabled` | 是否禁用 | _boolean \| undefined_ | `false` | 是 |
| `round` | 是否圆形按钮（图标按钮用，MD3 默认已为胶囊圆角） | _boolean \| undefined_ | `false` | 是 |
| `block` | 是否块级按钮 | _boolean \| undefined_ | `true` | 是 |
| `text` | 按钮文案 | _String_ | `''` | 是 |
| `icon` | 按钮图标节点 | _VNodeChild_ | - | 否 |
| `iconPosition` | 图标位置 | _'left' \| 'right'_ | `'left'` | 是 |
| `fetcher` | 请求状态控制器，自动绑定 loading 状态 | _FetcherState_ | - | 否 |
| `buttonProps` | 透传给 Varlet Button 的原生属性 | _Partial&lt;ButtonProps&gt;_ | `{}` | 是 |

### EnProvider 全局配置 (`button`)

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `type` | `'default'` | 按钮类型：default / primary / info / success / warning / danger |
| `size` | `'normal'` | 按钮尺寸：normal / mini / small / large |
| `disabled` | `false` | 是否禁用 |
| `round` | `false` | 是否圆形按钮（图标按钮用，MD3 默认已为胶囊圆角） |
| `block` | `true` | 是否块级元素 |
| `text` | `''` | 按钮文案 |
| `iconPosition` | `'left'` | 图标位置：left / right |
| `buttonProps` | `{}` | 透传给 Varlet Button 的原生属性 |

<!-- API:END -->

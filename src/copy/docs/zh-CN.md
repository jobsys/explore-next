# EnCopy 一键复制

轻量移动端一键复制组件，基于 `@vueuse/core` 的 `useClipboard({ legacy: true })` 与 Varlet `Snackbar`，支持自定义渲染、自定义复制逻辑与 `EnProvider` 全局配置覆盖。

### 引入

```js
import { EnCopy } from 'jobsys-explore-next'
```

### 基础用法

```html
<en-copy text="2026010101" />
```

<!-- API:START -->

## API

### Props

| 参数 | 说明 | 类型 | 默认值 | 支持全局覆盖 |
| --- | --- | --- | --- | --- |
| `text` | 待复制的文本内容（默认也作为展示文本） | _String_ | - | 否 |
| `customRender` | 自定义渲染展示内容 | _(text: string) =&gt; VNodeChild_ | - | 否 |
| `showIcon` | 是否显示复制图标 | _boolean \| undefined_ | `true` | 是 |
| `successText` | 复制成功提示文案 | _String_ | `'复制成功'` | 是 |
| `copy` | 自定义复制方法 | _((text: string) =&gt; void \| Promise&lt;void&gt;) \| null_ | `null` | 是 |

### EnProvider 全局配置 (`copy`)

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `showIcon` | `true` | 是否显示复制图标 |
| `successText` | `'复制成功'` | 复制成功提示文案 |
| `copy` | `null` | 自定义复制方法 |

<!-- API:END -->

# EnForm 表单

Schema 驱动的 Material Design 3 移动端表单组件，集成 Varlet Form 校验、远程拉取、本地草稿缓存、公式计算字段、原生多列级联与 `EnProvider` 全局配置覆盖。

### 引入

```js
import { EnForm } from 'jobsys-explore-next'
```

### 基础用法

```vue
<template>
  <en-form :form="items" :before-submit="onBeforeSubmit" />
</template>
```

### 柔和填充风格（soft 变体）

`EnForm`（`fieldVariant="soft"`）与独立表单控件（`EnField`、`EnSelect`、`EnDate`、`EnDatetime`、`EnTime`、`EnCascader`、`EnAddress` 及 `FieldShell`）支持 `soft` 变体，采用「上置静态标签 + 浅灰圆角填充」样式，自动隐藏浮动标签与底线，并在聚焦或校验失败时展示内描边。

变体解析优先级：组件实例 `variant` &gt; `EnProvider` 全局配置 `form.fieldVariant` &gt; `EnThemeProvider preset="soft"`（自动启用 `'soft'`） &gt; 默认 `'standard'`。

```vue
<template>
  <!-- 全局默认开启 soft 变体 -->
  <en-provider :config="{ form: { fieldVariant: 'soft' } }">
    <en-form :form="items" inset />
  </en-provider>

  <!-- 或在单个控件上显式指定 -->
  <en-field v-model="reason" label="请假事由" placeholder="简明扼要说明请假原因" variant="soft" required />
</template>
```

相关自定义 CSS 变量：

| 变量名 | 默认值 | 说明 |
| --- | --- | --- |
| `--en-field-soft-bg` | `var(--en-surface-muted, rgba(15, 23, 42, 0.045))` | `soft` 变体输入/控件容器背景色 |
| `--en-field-soft-radius` | `16px` | `soft` 变体输入/控件容器圆角 |
| `--en-field-soft-padding` | `10px 14px` | `soft` 变体输入区域内边距 |
| `--en-form-inset-padding` | `16px` | `EnForm` 开启 `inset` 时的卡片内边距 |
| `--en-form-inset-radius` | `20px` | `EnForm` 开启 `inset` 时的卡片圆角 |

<!-- API:START -->

## API

### Props

| 参数 | 说明 | 类型 | 默认值 | 支持全局覆盖 |
| --- | --- | --- | --- | --- |
| `title` | 表单标题 | _String_ | - | 否 |
| `labelWidth` | 表单项 label 宽度 | _[String, Number]_ | `'6.2em'` | 是 |
| `colon` | 是否在 label 后添加冒号 | _boolean \| undefined_ | `false` | 是 |
| `inset` | 是否使用卡片圆角风格 | _boolean \| undefined_ | `false` | 是 |
| `data` | 初始表单数据 | _Record&lt;string, any&gt; \| string_ | - | 否 |
| `autoLoad` | 是否自动加载远程数据 | _boolean \| string[] \| string \| undefined_ | `true` | 是 |
| `fetchUrl` | 获取表单数据的 URL | _String_ | - | 否 |
| `extraData` | 额外提交/请求参数 | _Record&lt;string, any&gt;_ | - | 否 |
| `disabled` | 是否禁用表单 | _boolean \| undefined_ | `false` | 是 |
| `readonly` | 是否只读 | _boolean \| undefined_ | `false` | 是 |
| `fixed` | 提交按钮是否固定在底部 | _boolean \| undefined_ | `false` | 是 |
| `submitUrl` | 提交数据 URL | _String_ | - | 否 |
| `submitButtonText` | 提交按钮文字 | _String_ | `'保存'` | 是 |
| `submitConfirmText` | 提交确认提示内容 | _String_ | - | 否 |
| `submitDisabled` | 是否禁用提交按钮 | _Boolean_ | - | 否 |
| `fillMode` | 表单项变更后的数据回填模式 | _'auto' \| 'init' \| ((ctx: any) =&gt; void) \| undefined_ | `'auto'` | 是 |
| `closable` | 是否显示取消/关闭按钮 | _boolean \| undefined_ | `false` | 是 |
| `cancelButtonText` | 取消按钮文字 | _String_ | `'取消'` | 是 |
| `close` | 点击取消时的回调 | _() =&gt; void_ | - | 否 |
| `dividerProps` | 分割线配置 | _Record&lt;string, any&gt;_ | - | 否 |
| `cacheable` | 本地草稿缓存 key | _String_ | - | 否 |
| `form` | 表单项 Schema 配置 | _EnFormItemConfig[] \| (() =&gt; EnFormItemConfig[])_ | - | 否 |
| `format` | 提交前数据格式化配置 | _FormFormatOptions_ | `{}` | 是 |
| `afterFetched` | 远程表单数据获取后的回调 | _(res: any) =&gt; any_ | `null` | 是 |
| `beforeSubmit` | 提交前拦截函数（返回 false 阻止提交，返回对象替换提交体） | _(ctx: { formatForm: Record&lt;string, any&gt;; originalForm: Record&lt;string, any&gt; }) =&gt; any_ | - | 否 |
| `afterSubmit` | 提交成功后的自定义回调 | _(res: any) =&gt; void_ | - | 否 |
| `fieldVariant` | 输入框默认风格：standard / outlined / filled / soft | _EnFieldVariant_ | `'standard'` | 是 |
| `helpMode` | 字段 help 提示默认展示方式：tooltip / inline / bottom | _'tooltip' \| 'inline' \| 'bottom'_ | `'tooltip'` | 是 |
| `formProps` | 透传给 Varlet Form 的原生属性 | _Partial&lt;FormProps&gt;_ | `{}` | 是 |

### EnProvider 全局配置 (`form`)

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `labelWidth` | `'6.2em'` | 表单项 label 宽度 |
| `colon` | `false` | 是否在 label 后添加冒号 |
| `inset` | `false` | 是否使用卡片圆角风格 |
| `autoLoad` | `true` | 是否自动加载远程数据 |
| `disabled` | `false` | 是否禁用表单 |
| `readonly` | `false` | 是否只读 |
| `fixed` | `false` | 提交按钮是否固定在底部 |
| `submitButtonText` | `'保存'` | 提交按钮文字 |
| `cancelButtonText` | `'取消'` | 取消按钮文字 |
| `fillMode` | `'auto'` | 表单项变更后的数据回填模式 |
| `closable` | `false` | 是否显示取消/关闭按钮 |
| `format` | `{}` | 提交前自动格式化配置 |
| `afterFetched` | `null` | 远程表单数据获取后的回调 |
| `fieldVariant` | `'standard'` | 输入框默认风格 |
| `helpMode` | `'tooltip'` | 字段 help 提示默认展示方式 |
| `formProps` | `{}` | 透传给 Varlet Form 的原生属性 |

<!-- API:END -->

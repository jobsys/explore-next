# EnUploader 文件上传

基于 Varlet Uploader 封装的文件与图片上传组件，支持单/多文件标准化输出、`EnProvider` 全局配置覆盖与磁盘标识 `_disk`。

### 引入

```js
import { EnUploader } from 'jobsys-explore-next'
```

### 基础用法

```html
<en-uploader v-model="file" action="/api/upload" />
```

### 输出数据结构说明

`modelValue` 会依据 `defaultFileItem` 的字段映射提取结果，并自动附加 `_type: 'file'` 与 `_disk` 标识；仅当初始回显或上传接口响应中显式包含 `id` 时才会保留 `id` 字段，组件内部已隔离 Varlet `VarUploader` 自动生成的数字自增 `id`，避免污染业务提交数据。

<!-- API:START -->

## API

### Props

| 参数 | 说明 | 类型 | 默认值 | 支持全局覆盖 |
| --- | --- | --- | --- | --- |
| `modelValue` | 绑定文件值（单文件时为对象，多文件时为数组） | _Record&lt;string, any&gt; \| Record&lt;string, any&gt;[]_ | - | 否 |
| `name` | 上传文件字段名 | _String_ | `'file'` | 是 |
| `accept` | 接受上传的文件类型 | _String_ | `''` | 是 |
| `headers` | 上传请求头 | _Record&lt;string, string&gt;_ | `{}` | 是 |
| `type` | 上传展示风格：picture / text | _'picture' \| 'text'_ | `'picture'` | 是 |
| `disabled` | 是否禁用 | _boolean \| undefined_ | `false` | 是 |
| `readonly` | 是否只读 | _boolean \| undefined_ | `false` | 是 |
| `maxSize` | 单个文件大小上限（MB） | _Number_ | `10` | 是 |
| `maxNum` | 上传文件数量上限 | _Number_ | `1` | 是 |
| `multiple` | 是否支持多选 | _boolean \| undefined_ | `false` | 是 |
| `action` | 上传地址（优先级高于 EnProvider uploader.uploadUrl） | _String_ | - | 否 |
| `afterUpload` | 上传后的数据处理回调 | _(res: any) =&gt; Record&lt;string, any&gt;_ | - | 否 |
| `extraData` | 上传附带参数 | _Record&lt;string, any&gt;_ | - | 否 |
| `uploadText` | 文字模式下的上传按钮文案 | _String_ | `'上传'` | 是 |
| `disk` | 上传盘符标志 | _String_ | `''` | 是 |
| `preview` | 自定义文件预览回调（优先级高于 EnProvider uploader.defaultPreview） | _(file: Record&lt;string, any&gt;) =&gt; void_ | - | 否 |
| `defaultPreview` | 全局默认文件预览回调 | _((file: Record&lt;string, any&gt;) =&gt; void) \| null_ | `null` | 是 |
| `uploaderProps` | 透传给 Varlet Uploader 的原生属性 | _Partial&lt;UploaderProps&gt;_ | `{}` | 是 |

### EnProvider 全局配置 (`uploader`)

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `uploadUrl` | `''` | 默认上传地址 |
| `defaultFileItem` | `{     id: 'id',     name: 'name',     url: 'url',     path: 'path',     thumbUrl: 'thumbUrl',   }` | 文件字段映射 |
| `name` | `'file'` | 上传文件字段名 |
| `accept` | `''` | 接受上传的文件类型 |
| `headers` | `{}` | 上传请求头 |
| `type` | `'picture'` | 上传展示风格：picture / text |
| `disabled` | `false` | 是否禁用 |
| `readonly` | `false` | 是否只读 |
| `maxSize` | `10` | 单个文件大小上限（MB） |
| `maxNum` | `1` | 上传文件数量上限 |
| `multiple` | `false` | 是否支持多选 |
| `disk` | `''` | 上传盘符标志 |
| `uploadText` | `'上传'` | 文字模式上传按钮文案 |
| `defaultPreview` | `null` | 全局默认文件预览回调 |
| `uploaderProps` | `{}` | 透传给 Varlet Uploader 的原生属性 |

<!-- API:END -->

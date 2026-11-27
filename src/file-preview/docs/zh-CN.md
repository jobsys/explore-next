# EnFilePreview 文件预览

移动端全屏文件预览外壳，协议完全对齐 PC 端 `NewbieFilePreview`：负责签名 URL 扩展名识别、加载/错误边界、图片预览兜底与下载入口，具体文档渲染引擎推荐由业务方通过 `EnProvider` 异步注入 `@file-viewer/vue3` 的 `FileViewer`。

### 引入

```js
import { EnFilePreview } from 'jobsys-explore-next'
```

### 全局注入渲染器（推荐）

```js
import { defineAsyncComponent, markRaw } from 'vue'
import officePreset from '@file-viewer/preset-office'
import litePreset from '@file-viewer/preset-lite'

const FileViewer = markRaw(
  defineAsyncComponent(() => import('@file-viewer/vue3').then((m) => m.FileViewer))
)

const providerConfig = {
  filePreview: {
    renderer: FileViewer,
    options: {
      preset: markRaw([litePreset, officePreset]),
      rendererMode: 'replace',
      toolbar: { position: 'bottom-right', print: false, exportHtml: false },
    },
  },
}
```

<!-- API:START -->

## API

### Props

| 参数 | 说明 | 类型 | 默认值 | 支持全局覆盖 |
| --- | --- | --- | --- | --- |
| `open` | 是否可见（v-model:open，对齐 PC 端 NewbieFilePreview） | _boolean \| undefined_ | - | 否 |
| `show` | 是否可见（v-model:show，对齐 Varlet 习惯） | _boolean \| undefined_ | - | 否 |
| `url` | 文件地址 | _String_ | - | 否 |
| `name` | 文件名（URL 无扩展名时用于识别类型与标题展示） | _String_ | - | 否 |
| `path` | 文件路径（优先用于提取扩展名） | _String_ | - | 否 |
| `file` | 文件对象，未传 url / name / path 时从这里读取 | _Record&lt;string, any&gt; \| undefined_ | - | 否 |
| `loading` | 是否正在准备文件地址 | _Boolean_ | - | 否 |
| `renderer` | 文档渲染器组件（例如 | _Component \| ((...args: any[]) =&gt; any) \| null_ | `null` | 是 |
| `options` | 传给渲染器的配置 | _Record&lt;string, any&gt;_ | `{}` | 是 |
| `fullscreen` | 是否全屏展示 | _boolean \| undefined_ | `true` | 是 |
| `showDownload` | 顶栏是否显示下载/外链入口 | _boolean \| undefined_ | `true` | 是 |
| `loadingText` | 加载中文案 | _String_ | `'正在加载文档...'` | 是 |
| `unsupportedText` | 不支持预览提示文案 | _String_ | `'暂不支持预览该文件类型'` | 是 |
| `failedText` | 渲染失败提示文案 | _String_ | `'文档加载失败'` | 是 |
| `downloadText` | 下载按钮文案 | _String_ | `'下载文件'` | 是 |
| `emptyText` | 空状态提示文案 | _String_ | `'暂无预览内容'` | 是 |
| `popupProps` | 透传给 Varlet Popup 的原生属性 | _Partial&lt;PopupProps&gt;_ | `{}` | 是 |

### EnProvider 全局配置 (`filePreview`)

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `renderer` | `null` | 文档渲染器组件 |
| `options` | `{}` | 透传给渲染器的配置 |
| `fullscreen` | `true` | 是否全屏展示预览弹层 |
| `showDownload` | `true` | 顶栏是否显示下载入口 |
| `loadingText` | `'正在加载文档...'` | 加载中文案 |
| `unsupportedText` | `'暂不支持预览该文件类型'` | 不支持预览提示文案 |
| `failedText` | `'文档加载失败'` | 渲染失败提示文案 |
| `downloadText` | `'下载文件'` | 下载按钮文案 |
| `emptyText` | `'暂无预览内容'` | 空数据提示文案 |
| `popupProps` | `{}` | 透传给 Varlet Popup 的原生属性 |

<!-- API:END -->

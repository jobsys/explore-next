# 快速开始

`jobsys-explore-next` 是基于 Vue 3、TypeScript 与 Varlet UI（Material Design 3）构建的现代化移动端业务组件库，与旧版 `jobsys-explore`（Vant）样式与命名空间完全隔离，支持在 `uni-affair` 中渐进式共存迁移。

### 安装

```bash
pnpm add jobsys-explore-next @varlet/ui
# 如需在移动端预览 PDF / Word / Excel / PPT，按需在业务项目安装：
pnpm add @file-viewer/vue3 @file-viewer/preset-office @file-viewer/preset-lite
```

### 完整引入

```ts
import { createApp } from 'vue'
import ExploreNext from 'jobsys-explore-next'
import Varlet from '@varlet/ui'
import '@varlet/ui/es/style'
import 'jobsys-explore-next/style.css'
import App from './App.vue'

createApp(App).use(Varlet).use(ExploreNext).mount('#app')
```

### 原子化 CSS（Tailwind CSS v4）

本项目基于 Varlet UI 3.20+ 构建，支持通过 `@varlet/preset-tailwindcss` 在 Tailwind CSS v4 中直接使用 Varlet 的颜色、字号与响应式断点变量，并与 `EnThemeProvider` 的 MD2/MD3、明暗模式及动态主色实时联动：

```bash
pnpm add -D tailwindcss @tailwindcss/vite @varlet/preset-tailwindcss
```

```js
// tailwind.config.js
import { presetVarlet } from '@varlet/preset-tailwindcss'

export default {
  presets: [presetVarlet()],
}
```

```css
/* src/style.css */
@import "tailwindcss";
@config "../tailwind.config.js";
```

在模板中可直接使用 Varlet 语义色与 HSL 透明度类：

```html
<div class="bg-primary text-on-primary text-md p-3 rounded-xl">主色卡片</div>
<div class="bg-primary-container text-on-primary-container p-3 rounded-xl">Tonal 容器</div>
<div class="bg-hsl-primary/50 text-hsl-text/70 p-3 rounded-xl">HSL 透明度</div>
```

### 全局主题、配置与文件预览根壳

推荐在应用根组件中统一挂载 `EnThemeProvider`、`EnProvider` 与全局 `<en-file-preview>`：

```html
<template>
  <en-theme-provider preset="md3" scheme="light" color-primary="#1ea69a">
    <en-provider :config="providerConfig">
      <router-view />
      <en-file-preview ref="previewRef" />
    </en-provider>
  </en-theme-provider>
</template>
```

```ts
import { defineAsyncComponent, markRaw, reactive, ref } from 'vue'
import officePreset from '@file-viewer/preset-office'
import litePreset from '@file-viewer/preset-lite'

const FileViewer = markRaw(
  defineAsyncComponent(() => import('@file-viewer/vue3').then((m) => m.FileViewer))
)
const previewRef = ref()

const providerConfig = reactive({
  filePreview: {
    renderer: FileViewer,
    options: {
      preset: markRaw([litePreset, officePreset]),
      rendererMode: 'replace',
    },
  },
  uploader: {
    uploadUrl: '/api/upload',
    defaultPreview: (file: Record<string, any>) => previewRef.value?.open(file),
  },
})
```

### 移动端与桌面端适配

1. **CSS 与运行时主题单位适配**：组件库样式基于 `375px` 设计稿以 `px` 发布。若宿主项目使用 `postcss-pxtorem` 或 `postcss-px-to-viewport` 进行缩放，需在 `<en-theme-provider>` 上同步设置 `unit="rem"`（如 `:rem-options="{ rootFontSize: 37.5 }"`) 或 `unit="viewport"`，确保运行时注入的 Varlet MD3 主题变量同步缩放。
2. **桌面端交互适配**：Varlet 组件基于 `touch` 事件开发，若需在 PC 浏览器中预览或交互，请在宿主应用入口引入 `@varlet/touch-emulator`：

```ts
import '@varlet/touch-emulator'
```

### 组件总览

| 分类 | 组件 / 能力 | 说明 |
| --- | --- | --- |
| 基础架构 | `EnProvider`、`EnThemeProvider` | 全局配置覆盖（F-031）与 MD2/MD3 明暗主题切换 |
| 基础交互 | `EnButton`、`EnUploader`、`EnCopy`、`EnPassword` | 联动 `fetcher.loading` 防连点、标准附件上传与预览联动、一键复制、密码强度输入 |
| 表单体系 | `EnForm`、`EnField`、`EnSelect`、`EnDate`、`EnDatetime`、`EnTime`、`EnSwitch`、`EnRadio`、`EnCheckbox`、`EnRate`、`EnSlider`、`EnFieldUploader`、`EnCascader`、`EnAddress`、`EnComputedField` | Schema 驱动表单、公式计算、级联与省市区选择 |
| 矩阵题型 | `EnMatrixRadio`、`EnMatrixScale`、`EnMatrixCheckbox` | 矩阵单选、量表、多选及按行必填校验 |
| 检索分页 | `EnSearch`、`EnPagination` | 对齐 `FilterScope` 协议的搜索栏、分页列表与持久化 |
| 特色业务 | `EnSignaturePad`、`EnSurvey`、`EnFilePreview` | 手写签名板、分章节问卷调查、全屏文件预览外壳 |
| 工具导出 | `./hooks`、`./directives` | `useFetch`、`useCache`、`useSm3`/`useSm4`、树形工具、`v-auth` |

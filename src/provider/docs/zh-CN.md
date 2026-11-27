# Provider 全局配置与主题

`EnProvider` 允许在应用初始化时统一覆盖任意组件的任意可配置属性；`EnThemeProvider` 基于 Varlet `StyleProvider` 提供 MD3 / MD2 / Soft、明暗模式与品牌主色动态切换能力。

### 引入

```js
import { EnProvider, EnThemeProvider } from 'jobsys-explore-next'
```

### 全局配置覆盖示例

```vue
<template>
  <!-- 支持 preset: 'md3' | 'md2' | 'soft' -->
  <en-theme-provider preset="soft" scheme="light" color-primary="#1ea69a">
    <en-provider :config="{ button: { round: false, type: 'primary' } }">
      <app />
    </en-provider>
  </en-theme-provider>
</template>
```

### 主题单位适配（Rem / Viewport）

当宿主项目通过 `postcss-pxtorem` 或 `postcss-px-to-viewport` 转换样式中的 `px` 时，可通过 `unit` 属性同步转换运行时挂载的 Varlet 主题变量：

```vue
<template>
  <!-- 配合 postcss-pxtorem（如 rootValue: 37.5） -->
  <en-theme-provider unit="rem" :rem-options="{ rootFontSize: 37.5 }">
    <app />
  </en-theme-provider>

  <!-- 或配合 postcss-px-to-viewport（默认 375px -> 100vmin） -->
  <en-theme-provider unit="viewport" :viewport-options="{ viewportWidth: 375, viewportUnit: 'vmin' }">
    <app />
  </en-theme-provider>
</template>
```

### 覆盖优先级

```text
组件默认值 (config.ts)
  < EnProvider config[namespace]
  < 组件实例 props（显式传入，含 false / 0 / ""）
```

## API

### EnProvider Props

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `config` | 任意组件命名空间的全局配置覆盖包 | _Record&lt;string, Record&lt;string, any&gt;&gt;_ | `{}` |

### EnThemeProvider Props

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `preset` | 设计系统预设 | _'md3' \| 'md2' \| 'soft'_ | `'md3'` |
| `scheme` | 明暗模式 | _'light' \| 'dark'_ | `'light'` |
| `colorPrimary` | 品牌主色（Hex） | _string_ | `'#1ea69a'` |
| `unit` | 运行时主题变量的单位转换模式 | _'px' \| 'viewport' \| 'rem'_ | `'px'` |
| `viewportOptions` | `unit="viewport"` 时透传给 `Themes.toViewport` 的参数 | _ThemesToViewportOptions_ | `-` |
| `remOptions` | `unit="rem"` 时透传给 `Themes.toRem` 的参数 | _ThemesToRemOptions_ | `-` |
| `vars` | 额外的 CSS 变量覆盖 | _Record&lt;string, string&gt;_ | `{}` |
| `syncRoot` | 是否同步写入 `:root` 以支持 Teleport 弹层 | _boolean_ | `true` |

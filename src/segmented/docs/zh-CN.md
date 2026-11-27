# EnSegmented 分段控制器

用于展示多个互斥选项并支持平滑切换的分段控制器，内置**选中滑块**与 **Hover / Focus 穿行指示滑块**，支持计数徽标、键盘方向键导航、自适应宽度与 `EnProvider` 全局配置覆盖。

### 引入

```js
import { EnSegmented } from 'jobsys-explore-next'
```

### 基础用法

```html
<en-segmented v-model="phase" :options="['进行中', '未开始', '已结束']" />
```

### 带计数徽标与通栏模式

```html
<en-segmented
  v-model="phase"
  block
  :options="[
    { label: '进行中', value: 'ongoing', badge: 12 },
    { label: '未开始', value: 'upcoming', badge: 0 },
    { label: '已结束', value: 'ended', badge: 4 },
  ]"
/>
```

### 自定义渲染

```html
<en-segmented v-model="phase" :options="options">
  <template #label="{ option, active }">
    <span :style="{ fontWeight: active ? 700 : 400 }">{{ option.label }}</span>
  </template>
</en-segmented>
```

<!-- API:START -->

## API

### Props

| 参数 | 说明 | 类型 | 默认值 | 支持全局覆盖 |
| --- | --- | --- | --- | --- |
| `modelValue` | 当前选中的值 | _SegmentedValue_ | - | 否 |
| `options` | 分段选项列表 | _EnSegmentedRawOption[]_ | - | 否 |
| `size` | 分段尺寸 | _EnSegmentedSize_ | `'normal'` | 是 |
| `shape` | 外观形状 | _EnSegmentedShape_ | `'round'` | 是 |
| `block` | 是否撑满父容器宽度 | _boolean \| undefined_ | `false` | 是 |
| `disabled` | 是否禁用整个分段器 | _boolean \| undefined_ | `false` | 是 |
| `ripple` | 是否开启水波纹交互反馈 | _boolean \| undefined_ | `false` | 是 |

### EnProvider 全局配置 (`segmented`)

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `size` | `'normal'` | 分段尺寸：small / normal / large |
| `shape` | `'round'` | 外观形状：round（胶囊）/ default（圆角矩形） |
| `block` | `false` | 是否撑满父容器宽度 |
| `disabled` | `false` | 是否全局禁用 |
| `ripple` | `false` | 是否开启水波纹交互反馈 |

<!-- API:END -->

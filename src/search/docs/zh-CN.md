# EnSearch 搜索栏

协议完全对齐 `NewbieSearch` 与后端 `FilterScope`，提供移动端快捷搜索栏、状态分段筛选、高级筛选抽屉、多字段排序弹窗、生效条件 `VarChip` 标签与持久化支持。

### 引入

```js
import { EnSearch } from 'jobsys-explore-next'
```

### 基础用法

```html
<en-search
  :filterable-columns="[
    { key: 'name', title: '姓名', type: 'input' },
    { key: 'status', title: '状态', type: 'select', options: [{ label: '启用', value: 1 }, { label: '禁用', value: 0 }] },
    { key: 'age', title: '年龄', type: 'number', defaultCondition: 'between' }
  ]"
  @search="onSearch"
/>
```

### 紧凑输出协议与全局格式化

```html
<en-provider
  :config="{
    search: {
      outputMode: 'compact',
      valueFormatter: { date: (v) => `${v} 00:00:00` }
    }
  }"
>
  <en-search :filterable-columns="columns" @search="onSearch" />
</en-provider>
```

<!-- API:START -->

## API

### Props

| 参数 | 说明 | 类型 | 默认值 | 支持全局覆盖 |
| --- | --- | --- | --- | --- |
| `filterableColumns` | 搜索项配置列表或返回配置列表的函数 | _SearchItemConfig[] \| (() =&gt; SearchItemConfig[])_ | - | 否 |
| `sortableColumns` | 可排序字段配置列表或返回配置列表的函数 | _SortColumnConfig[] \| (() =&gt; SortColumnConfig[])_ | - | 否 |
| `statusFilter` | 状态分段筛选配置 | _StatusFilterConfig \| undefined_ | - | 否 |
| `persistence` | 持久化配置：true / key 字符串 / 配置对象 | _boolean \| string \| SearchPersistenceConfig_ | - | 否 |
| `quickKey` | 顶部快捷搜索框绑定的字段 key，默认自动匹配首个 input/textarea 搜索项 | _String_ | - | 否 |
| `showSearchInput` | 是否显示顶部快捷搜索输入框 | _Boolean_ | - | 否 |
| `outputMode` | 输出协议模式：newbie / compact / flat | _SearchOutputMode_ | `'newbie'` | 是 |
| `disableConditions` | 是否禁用条件切换 | _boolean \| undefined_ | `false` | 是 |
| `autoQuery` | 是否在搜索条件变化后自动防抖触发搜索 | _boolean \| undefined_ | `false` | 是 |
| `placeholder` | 顶部快捷搜索框占位文案 | _String_ | `'请输入关键词搜索'` | 是 |
| `searchText` | 搜索按钮文案 | _String_ | `'搜索'` | 是 |
| `resetText` | 重置按钮文案 | _String_ | `'重置'` | 是 |
| `filterText` | 筛选按钮文案 | _String_ | `'筛选'` | 是 |
| `sortText` | 排序按钮文案 | _String_ | `'排序'` | 是 |
| `valueFormatter` | 按字段类型统一格式化查询值 | _SearchValueFormatterMap \| null_ | `null` | 是 |

### EnProvider 全局配置 (`search`)

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `outputMode` | `'newbie'` | 输出协议模式：newbie / compact / flat |
| `disableConditions` | `false` | 是否全局禁用搜索条件切换 |
| `autoQuery` | `false` | 是否在条件变化时自动触发搜索 |
| `placeholder` | `'请输入关键词搜索'` | 顶部快捷搜索输入框占位提示 |
| `searchText` | `'搜索'` | 搜索按钮文案 |
| `resetText` | `'重置'` | 重置按钮文案 |
| `filterText` | `'筛选'` | 筛选按钮文案 |
| `sortText` | `'排序'` | 排序按钮文案 |
| `valueFormatter` | `null` | 按字段类型映射的查询值格式化函数 |

<!-- API:END -->

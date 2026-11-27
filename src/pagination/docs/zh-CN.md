# EnPagination 分页列表

基于 Varlet `PullRefresh`、`List`、`Pagination`、`Sticky` 与 `Result` 封装的移动端分页列表组件，内置 `EnSearch` 联动、无限滚动与单页分页条切换、以及滚动位置/数据持久化。

### 引入

```js
import { EnPagination } from 'jobsys-explore-next'
```

### 基础用法（无限滚动）

```html
<en-pagination url="/api/students" :search="{ filterableColumns: columns }">
  <template #renderItem="{ item }">
    <div class="list-card">{{ item.name }}</div>
  </template>
</en-pagination>
```

### 单页分页条模式

```html
<en-pagination url="/api/students" :single-page="true" :page-size="15">
  <template #renderItem="{ item }">
    <div class="list-card">{{ item.name }}</div>
  </template>
</en-pagination>
```

<!-- API:START -->

## API

### Props

| 参数 | 说明 | 类型 | 默认值 | 支持全局覆盖 |
| --- | --- | --- | --- | --- |
| `url` | 请求数据 URL | _String_ | - | 否 |
| `search` | 嵌入 EnSearch 的配置对象 | _Record&lt;string, any&gt; \| null_ | - | 否 |
| `extraData` | 请求附带额外参数 | _Record&lt;string, any&gt;_ | - | 否 |
| `persistence` | 持久化配置：true 使用 URL Hash，字符串作为自定义 key | _boolean \| string_ | - | 否 |
| `request` | 自定义请求函数（优先于 url + useFetch） | _(params: Record&lt;string, any&gt;) =&gt; Promise&lt;any&gt;_ | - | 否 |
| `pullRefresh` | 下拉刷新配置（boolean 或 PullRefreshProps） | _boolean \| Partial&lt;PullRefreshProps&gt; \| undefined_ | `true` | 是 |
| `searchFixed` | 搜索栏是否吸顶（boolean 或 StickyProps） | _boolean \| Partial&lt;StickyProps&gt; \| undefined_ | `true` | 是 |
| `method` | 请求方式：get / post | _'get' \| 'post'_ | `'get'` | 是 |
| `autoLoad` | 是否自动加载 | _boolean \| undefined_ | `true` | 是 |
| `pageSize` | 每页条数 | _Number_ | `10` | 是 |
| `afterFetched` | 加载后数据标准化回调 | _((res: any) =&gt; PaginationResult) \| null_ | `null` | 是 |
| `emptyText` | 空数据文案 | _String_ | `'暂无内容'` | 是 |
| `loadingText` | 加载中文案 | _String_ | `'加载中...'` | 是 |
| `finishText` | 加载完毕文案 | _String_ | `'加载完毕'` | 是 |
| `errorText` | 加载失败文案 | _String_ | `'加载失败，点击重新加载'` | 是 |
| `offset` | 滚动条与底部距离小于 offset 时触发加载 | _number \| string_ | `100` | 是 |
| `singlePage` | 是否单页分页条模式 | _boolean \| undefined_ | `false` | 是 |
| `requestKeys` | 请求分页字段映射 | _Partial&lt;PaginationRequestKeys&gt;_ | `{     currentPage: 'page',     pageSize: 'page_size',   }` | 是 |
| `listProps` | 透传给 Varlet List 的原生属性 | _Partial&lt;ListProps&gt;_ | `{}` | 是 |
| `paginationProps` | 透传给 Varlet Pagination 的原生属性 | _Partial&lt;PaginationProps&gt;_ | `{}` | 是 |

### EnProvider 全局配置 (`pagination`)

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `requestKeys` | `{     currentPage: 'page',     pageSize: 'page_size',   }` | 请求分页参数字段映射 |
| `pageSize` | `10` | 每页条数 |
| `method` | `'get'` | 请求方式：get / post |
| `pullRefresh` | `true` | 下拉刷新配置 |
| `searchFixed` | `true` | 搜索栏吸顶配置 |
| `autoLoad` | `true` | 是否自动加载 |
| `singlePage` | `false` | 是否单页分页条模式 |
| `emptyText` | `'暂无内容'` | 空数据提示文案 |
| `loadingText` | `'加载中...'` | 加载中文案 |
| `finishText` | `'加载完毕'` | 加载完毕文案 |
| `errorText` | `'加载失败，点击重新加载'` | 加载失败文案 |
| `offset` | `100` | 触发加载的底部偏移量 |
| `afterFetched` | `null` | 接口响应标准化回调 |
| `listProps` | `{}` | 透传给 Varlet List 的原生属性 |
| `paginationProps` | `{}` | 透传给 Varlet Pagination 的原生属性 |

<!-- API:END -->

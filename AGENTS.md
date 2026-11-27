# jobsys-explore-next 开发与视觉规范

> 补充 `DEVELOPMENT.md` 的项目级工程约束，所有新组件开发与样式重构均须遵守。

## 1. 移动端 Material Design 3 视觉与布局规范

- **表面色阶替代 1px 硬边框**：输入框、选项胶囊、条件徽标、排序行等优先使用表面色阶填充（`var(--en-surface-muted, var(--color-surface-container, rgba(128, 128, 128, 0.08)))`）与无边框设计，避免全屏堆砌 `1px solid` 线框。
- **主色克制与 Tonal 层次**：同一视口内仅保留 1 个主视觉焦点；激活态选项、生效标签与角标优先使用 `var(--en-primary-container)` + `var(--en-on-primary-container)`（或 `var(--color-primary)`）Tonal 浅底，避免多处同时铺满高饱和实心主色块。
- **窄屏留白（375px 基准）**：移动端顶部搜索栏以通栏无边框胶囊输入框为主体（回车/清除即触发查询），右侧收敛为轻量圆形图标按钮（`36px × 36px`），禁止在单行内并排堆放多个大块文字按钮挤压输入框宽度。
- **同一面板控件完全统一**：同一表单或抽屉内的文本输入、数字区间、日期/级联选择器必须统一基于同一种控件体系（如只读 `VarInput` + `#append-icon`），并保持相同的高度、圆角与字号；覆盖 `--field-decorator-*` / `--input-*` 变量时，必须同时作用于被 `VarPopup` Teleport 出去的弹层容器类名（如 `.en-search, .en-search__drawer, .en-search__sort-popup`）。
- **禁止写死浅色兜底**：所有背景、文字、边框与填充色必须通过 `--en-*` 及 Varlet `--color-*` 语义变量声明，确保 MD2/MD3 与 Light/Dark 切换一致。
- **良好的动效与交互反馈**：优先使用 Varlet 内置具备标准 Material Design 动效的组件（如 `VarTabs` + `VarTab` 的滑动指示条、水波纹 Ripple 与横向自动居中滚动，以及 `VarPopup`、`VarCollapse` 等），**禁止**用静态 DOM + `::after` 伪元素生硬瞬切激活态；指示条/滑块类动效必须基于单一共享指示元素做 `transform`/`width` 位移过渡，自定义状态切换（如计数徽标、选中态、图标旋转等）须配置 `0.2s–0.3s` 平滑 `transition`；异步数据更新导致选项宽度变化后，须在 `nextTick` 调用 `resize()` 重新同步指示条位置。

## 2. 共享子组件样式自包含

- 任何被多个业务组件复用的内部基础组件（如 `PickerPopup.tsx`），**禁止**把自身的布局 CSS 寄生在其他入口文件（如 `src/form/index.less`）中；必须拆分为独立 `.less` 文件并在组件自身 `.tsx` 顶部显式 `import`，确保按需引入时样式不丢失。

## 3. Varlet 3.20.12 实测约束

- **`VarInput`**：有外置标题时传 `hint={false}` 关闭浮动占位留白；只读选择器触发器使用 `readonly` + `clearable={Boolean(val)}` + `#append-icon`。
- **`VarButton`**：扁平化/抽屉操作按钮传 `elevation={false}` 去除默认阴影；矩形或块级按钮保持默认 `round={false}`。
- **`VarChip`**：关闭属性为 `closeable`（非 `closable`），关闭图标类名为 `.var-chip--close`。
- **`VarList`**：无 `disabled` 属性；单页分页模式（`singlePage`）应直接渲染列表项 + `VarPagination`，不要渲染 `VarList`。
- **`VarPagination`**：移动端默认 `simple: true`，仅渲染上一页/输入框/下一页。
- **`VarTabs` / `VarTab`**：默认 `--tabs-background` 为 `#fff`，必须覆写为 `transparent` 或语义背景变量以适配暗黑模式；选项 `value` 含空字符串/数字/布尔值时以选项索引 `index` 绑定 `active` / `name`；异步更新选项文本或计数后须在 `nextTick` 调用 `tabsRef.value?.resize()`。

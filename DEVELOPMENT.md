# `jobsys-explore-next` 开发与迁移规划文档

> 本文档用于沉淀 `jobsys-explore-next` 的架构规范、已验证的 Varlet 踩坑经验以及后续阶段的详细实施蓝图，方便在新会话中无缝接手开发。

---

## 一、项目定位与共存策略

- **仓库路径**：`D:\statics\explore-next`
- **包名**：`jobsys-explore-next`
- **组件与样式前缀**：`En*`（CSS 类名 `.en-*`、CSS 变量 `--en-*`）
- **核心目标**：为 `D:\www\uni-affair` 的移动端（优先学生端）提供基于 **Vue 3 + TypeScript + Varlet UI（Material Design 3）** 的现代化组件库，具备流畅的 MD3 动效、明暗模式与品牌主色切换能力。
- **共存策略**：与旧库 `jobsys-explore`（`Ex*` + Vant `.van-*` / `--van-*`）完全解耦并保持样式前缀隔离，允许 `uni-affair` 管理端继续稳定运行旧版，学生端按模块渐进迁移。
- **环境基线**：Node `>=22.13.0`、pnpm `9.15.4`、`@varlet/ui` `3.20.12`、`@varlet/cli` `3.20.12`、`vitest`、`oxlint`、`oxfmt`。

---

## 二、核心架构规范

### 1. `EnProvider` 全局配置覆盖（对齐 `D:\statics\newbie`）

每个组件不再由 `EnProvider` 维护固定参数清单，而是各自声明命名空间和默认值：

- **优先级**：`组件 config.ts 默认值 < EnProvider :config="{ [namespace]: {...} }" < 实例显式 props`
- **F-031 规则（强制）**：所有允许被全局覆盖的 prop，在 `props.ts` 中**必须声明 `default: undefined`**，具体默认值统一写在 `config.ts` 的 `*Defaults` 对象中；否则未传时实例值就已不是 `undefined`，会导致 `EnProvider` 无法覆盖。
- **跨入口共享**：注入 key 使用 `Symbol.for('jobsys-explore-next.config')`（`src/provider/config.ts`），确保主入口与 `./hooks`、`./directives` 子路径共享同一份注入。

### 2. `EnThemeProvider` 主题与明暗模式

- 基于 Varlet `StyleProvider.Component` 与 `Themes.md3Light` / `Themes.md3Dark` / `Themes.dark`（`src/provider/theme.ts`）。
- 支持 `preset: 'md3' | 'md2'`、`scheme: 'light' | 'dark'`、`colorPrimary`（默认 `#1ea69a`，自动计算 MD3 所需的 `--hsl-primary`、`--hsl-primary-container`、`--hsl-on-primary-container`）。
- 默认同步写入 `:root`（`syncRoot: true`），并在卸载时清理，确保 Teleport 弹层（`Popup`、`Dialog`、`Snackbar`）也能继承主题。
- 组件 `index.less` 中禁止写死浅色兜底，统一使用 Varlet 原生变量兜底：
  - 背景：`var(--en-surface, var(--color-surface-container-low, var(--color-body, #fff)))`
  - 主文字：`var(--en-text, var(--color-text, rgba(0, 0, 0, 0.85)))`
  - 次级文字：`var(--en-text-secondary, var(--color-on-surface-variant, #6d6d6d))`
  - 边框：`var(--en-border-color, var(--color-outline, #ebedf0))`

### 3. 自动 API 文档与示例预览

- `pnpm docs:api`（`scripts/generate-api-docs.mjs`）会自动解析每个组件目录下的 `props.ts`（TS 类型 + JSDoc）和 `config.ts`（默认值 + 全局覆盖），更新 `docs/zh-CN.md` 中 `<!-- API:START -->` 与 `<!-- API:END -->` 之间的表格。
- **文档 Markdown 注意事项**：`@varlet/cli` 会把 `.md` 当成 Vue SFC 编译，表格或正文中的泛型尖括号 `<...>` 必须转义为 `&lt;...&gt;`（脚本已自动处理；手写段落同样需注意）。
- **组件示例注意事项**：每个组件的 `example/index.vue` 都要引入 `watchTheme`（来自 `@varlet/cli/client`）并外包 `<en-theme-provider :preset="preset" :scheme="scheme">`，确保文档站顶栏切换 MD2/MD3 与 Light/Dark 时示例同步生效。

---

## 三、已验证的 Varlet 3.20.12 踩坑备忘

1. **`VarButton` 的 `round` 含义不同**：Vant 中 `round` 是胶囊圆角，而 Varlet 中 `round: true` 会应用 `border-radius: 50%; padding: 6px;`（圆形图标按钮用），在 `block` 下会被拉成扁椭圆；Varlet MD3 按钮默认已有 `--button-border-radius: 100px` 胶囊圆角，因此 `EnButton` 默认 `round: false`。
2. **`VarPicker`（`Picker.Component`）确认取值**：当 `toolbar={false}` 由外部弹层控制确认时，必须通过 `pickerRef.value.confirm()` 触发内部的 `stopScroll()` + `getPicked()`，并在 `@confirm` 回调里读取选中值，否则未滚动或滚动未停稳时拿不到值。
3. **`FormDetails` 的 `extra-message` 插槽**：Varlet 在 `<Transition>` 内直接渲染 `$slots['extra-message']`，绝对不能传包含 `undefined`/`''` 的空 Fragment `<>...</>`，否则会触发 `Cannot read properties of undefined (reading 'key')`；必须仅在有内容时挂载该插槽，且根部返回单个 `<div>`。
4. **`VarTooltip` 点击触发**：不要在 `<VarTooltip>` 内部图标上直接 `e.stopPropagation()`，否则会阻止 Tooltip 自身收到点击事件；应将 `stopPropagation` 放在 `<VarTooltip>` 外层包裹 `<span>` 上。
5. **`Dialog` 与 `VarForm.validate()` 返回值**：
   - `Dialog({ message })` 取消时**不会 reject**，而是 resolve 为 `'cancel' | 'close'`，需判断 `action === 'confirm'`。
   - `VarForm.validate()` 校验失败时**不会 reject**，而是 resolve `false`，需判断 `const valid = await formRef.value?.validate()`。
6. **`@varlet/cli` 目录与导出要求**：
   - 根目录 `docs/*.md` 至少需保留一篇（如 `docs/home.zh-CN.md`），否则 `.varlet/pc.routes.ts` 会生成 `,,` 导致 `vue-router` 崩溃。
   - `src/*` 下所有被 `varlet-cli compile` 扫描的目录（包括 `hooks/`）都需要有 `default` 导出，否则 bundle 阶段报错。

7. **`VarList` 无 `disabled` 属性**：在 `singlePage` 单页分页模式下，不要渲染 `VarList`，应直接渲染列表项 + `VarPagination`。
8. **`VarChip` 关闭属性**：使用 `closeable`（非 `closable`），关闭图标类名为 `.var-chip--close`。
9. **`VarInput` 与 Teleport 弹层变量作用域**：有外置标题时传 `hint={false}` 关闭浮动占位留白；覆盖 `--field-decorator-*` / `--input-*` 变量时必须同时作用于被 `VarPopup` Teleport 出去的弹层容器类名。
10. **`VarPagination` 移动端默认模式**：移动端默认 `simple: true`，仅渲染上一页 / 输入框 / 下一页。
11. **`VarUploader` 内部自增 `id` 隔离**：`VarUploader` 会为文件项自动注入自增数字 `id`（`0, 1, 2...`），提取业务文件对象时需通过 `_hasExternalId` 区分外部/服务端 `id` 与内部 `id`，避免上传响应未返回 `id` 时误将内部数字 `id` 写入 `modelValue`。

---

## 四、当前进度总览

### 已完成

- **阶段 1（基础工程与标杆组件）**：
  - `package.json`、`tsconfig.json`、`varlet.config.mjs`、`vitest.config.ts`、`oxlint`、`oxfmt`、`scripts/generate-api-docs.mjs`。
  - `src/provider/`：`EnProvider`、`EnThemeProvider`、`useComponentConfig`、`useTheme`。
  - `src/hooks/`：全部 TS 化（`network.ts`、`form.ts`、`cache.ts`、`datetime.ts`、`regex.ts`、`cipher.ts`、`tree.ts`）。
  - `src/directives/`：`v-auth` 指令及 `setDefaultPermissions`。
  - `src/button/`：`EnButton`（含单测、文档、示例）。
- **阶段 2（上传与表单体系）**：
  - `src/uploader/`：`EnUploader`（单/多文件标准化、`_disk`、图片/文字模式、自定义预览与 `defaultPreview` 全局联动、内部 `id` 隔离）。
  - `src/form/`：`EnForm`、`FormItem`、`FieldShell`（独立 `field-shell.less`）、`PickerPopup`（独立 `picker-popup.less`）、`EnField`（独立 `field.less`）、`EnSelect`、`EnDate`、`EnTime`、`EnDatetime`、`EnSwitch`、`EnRadio`、`EnCheckbox`、`EnRate`、`EnSlider`、`EnFieldUploader`、`EnCascader`、`EnAddress`、`EnComputedField` + `formula-engine.js`（支持 `soft` 变体及 `EnProvider` 全局继承）。
  - **已明确剔除不迁移**：`ExGrid`、`ExDecorator`、`ExTheme`、`ExNumber`、`ExSector`、`ExQrcode`（`ExResult` 由 Varlet 原生 `<var-result>` 替代）。
- **阶段 3（`EnSearch` 与 `EnPagination`）**：
  - `src/search/`：`EnSearch`（`newbie` / `compact` / `flat` 协议、条件集与 `normalizeConditionValue`、MD3 胶囊搜索栏 + 抽屉筛选 + 排序弹窗 + `VarChip` 标签 + 分段状态计数 + 持久化）。
  - `src/pagination/`：`EnPagination`（`VarPullRefresh` + `VarList` / `VarPagination` + `VarSticky` + `EnSearch` 联动 + 滚动与数据持久化）。
- **阶段 4（特色业务组件与文档预览）**：
  - `src/signature-pad/`：`EnSignaturePad`（基于 Varlet `Signature` 与 `Popup`、协议校验、只读回显、浅色纸张画布兼容暗色模式）。
  - `src/form/` 矩阵题型：`EnMatrixRadio`、`EnMatrixScale`、`EnMatrixCheckbox`（自包含 `matrix.less`，支持按行必填校验，已接入 `FormItem.tsx`）。
  - `src/survey/`：`EnSurvey`（`break` 自动分章、顶部进度条、开场/结束页、复用 `EnForm` 分页校验）。
  - `src/file-preview/`：`EnFilePreview`（零引擎依赖全屏预览外壳、签名 URL 扩展名识别、`EnProvider` 注入 `@file-viewer/vue3`、图片与下载兜底）。
- **组件库工程规范沉淀**：
  - `AGENTS.md`：固化移动端 MD3 表面色阶、主色克制、窄屏留白、共享子组件样式自包含及 Varlet 3.20.12 实测约束。
  - 全部组件均已注册到 `src/index.ts` 与 `varlet.config.mjs`，并通过 `pnpm docs:api`、`pnpm test`（40/40）、`pnpm lint`、`pnpm compile`、`pnpm build`。

---

## 五、后续阶段实施计划（阶段 5）

### 阶段 5：`uni-affair` 共存联调与试点迁移

- 在 `D:\www\uni-affair` 引入 `jobsys-explore-next` 与 `@varlet/ui`，验证与旧版 `jobsys-explore` + `vant` 共存无样式/命名冲突（重点排查 `postcss-pxtorem` 适配）。
- 搭建移动端新版根壳（`EnThemeProvider` + `EnProvider` + 全局 `<EnFilePreview>`，异步注入 `@file-viewer/vue3` + `preset-lite` + `preset-office`）。
- 选定学生端高频页面完成首例迁移联调。

---

## 六、常用命令与新会话启动提示

### 常用命令（工作目录 `D:\statics\explore-next`）

```bash
pnpm dev       # 启动文档站与移动端实时预览
pnpm docs:api  # 根据 props.ts / config.ts 自动更新 docs/zh-CN.md API 表格
pnpm test      # 运行 Vitest 单元测试
pnpm lint      # 运行 oxlint 代码检查
pnpm compile   # 编译组件库产物 (es/ lib/ umd/ types/)
pnpm build     # 构建静态文档预览站点 (site/)
```

### 新会话启动提示词模板

> 打开 `D:\statics\explore-next` 作为工作区后，直接发送：
> 「请先阅读 `DEVELOPMENT.md`，严格遵循其中的架构规范与 Varlet 踩坑备忘，开始执行 **阶段 3（`EnSearch` 与 `EnPagination`）**。」

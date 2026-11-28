# EnSurvey 问卷调查

基于 `EnForm` 与 Varlet `Progress` / `Result` 封装的分章节问卷调查组件，支持通过题目 `break` 自动拆页、章节校验门禁、顶部进度条、开场/结束页以及矩阵单选/量表/多选题型。

### 引入

```js
import { EnSurvey } from 'jobsys-explore-next'
```

### 基础用法

```html
<en-survey
  title="课程满意度调查"
  description="请根据本学期课程体验如实填写以下问卷。"
  show-intro
  :questions="questions"
  @success="onSuccess"
/>
```

<!-- API:START -->

## API

### Props

| 参数 | 说明 | 类型 | 默认值 | 支持全局覆盖 |
| --- | --- | --- | --- | --- |
| `title` | 问卷标题 | _String_ | - | 否 |
| `description` | 问卷说明 / 开场白 | _String_ | - | 否 |
| `questions` | 题目列表或返回题目列表的函数（通过 item.break 拆分为多个章节） | _EnFormItemConfig[] \| (() =&gt; EnFormItemConfig[])_ | - | 否 |
| `data` | 初始答卷数据 | _Record&lt;string, any&gt;_ | - | 否 |
| `showIntro` | 是否显示开场页 | _Boolean_ | - | 否 |
| `showFinish` | 提交后是否显示结束页 | _Boolean_ | - | 否 |
| `submitUrl` | 问卷提交接口 URL（不传时触发 submit / success 事件由外部处理） | _String_ | - | 否 |
| `beforeSubmit` | 提交前拦截/转换回调，返回 false 阻止提交，返回对象则替换提交数据 | _(payload: Record&lt;string, any&gt;) =&gt; boolean \| Record&lt;string, any&gt; \| Promise&lt;boolean \| Record&lt;string, any&gt;&gt;_ | - | 否 |
| `readonly` | 是否只读 | _Boolean_ | - | 否 |
| `disabled` | 是否禁用 | _Boolean_ | - | 否 |
| `formProps` | 透传给章节 EnForm 的附加属性 | _Record&lt;string, any&gt;_ | - | 否 |
| `showProgress` | 是否显示顶部进度条 | _boolean \| undefined_ | `true` | 是 |
| `showStepIndicator` | 是否显示页码指示 | _boolean \| undefined_ | `true` | 是 |
| `startButtonText` | 开场页开始按钮文案 | _String_ | `'开始填写'` | 是 |
| `prevButtonText` | 上一页按钮文案 | _String_ | `'上一页'` | 是 |
| `nextButtonText` | 下一页按钮文案 | _String_ | `'下一页'` | 是 |
| `submitButtonText` | 提交按钮文案 | _String_ | `'提交问卷'` | 是 |
| `finishTitle` | 结束页标题 | _String_ | `'提交成功'` | 是 |
| `finishDescription` | 结束页描述 | _String_ | `'感谢您的参与！'` | 是 |
| `slug` | 问卷标识（传入后提交载荷自动包装为 { slug, answers }） | _number \| string_ | - | 否 |
| `startChapter` | 起始章节（从 1 开始，如续填上次完成章节；0 表示从第 1 章开始） | _Number_ | - | 否 |
| `submitMode` | 提交模式（'final' 仅最后一章提交，'chapter' 每章独立提交） | _'final' \| 'chapter' \| undefined_ | `'final'` | 是 |
| `showQuestionNumber` | 是否自动为题目标题添加全局序号 | _boolean \| undefined_ | `false` | 是 |
| `showFinishButton` | 结束页是否显示完成按钮 | _Boolean_ | - | 否 |
| `finishButtonText` | 结束页完成按钮文案 | _String_ | `'完成'` | 是 |

### EnProvider 全局配置 (`survey`)

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `showProgress` | `true` | 是否显示顶部进度条 |
| `showStepIndicator` | `true` | 是否显示页码指示 |
| `startButtonText` | `'开始填写'` | 开场页开始按钮文案 |
| `prevButtonText` | `'上一页'` | 上一页按钮文案 |
| `nextButtonText` | `'下一页'` | 下一页按钮文案 |
| `submitButtonText` | `'提交问卷'` | 提交问卷按钮文案 |
| `finishTitle` | `'提交成功'` | 结束页标题 |
| `finishDescription` | `'感谢您的参与！'` | 结束页描述文案 |
| `submitMode` | `'final'` | 提交模式：'final' 仅最后一章统一提交，'chapter' 每章提交后进入下一章 |
| `showQuestionNumber` | `false` | 是否自动为题目标题添加全局序号 |
| `finishButtonText` | `'完成'` | 结束页完成按钮文案 |

<!-- API:END -->

### Events

| 事件名 | 说明 | 回调参数 |
| --- | --- | --- |
| `start` | 点击开场页开始按钮时触发 | - |
| `step-change` | 章节切换时触发 | `{ current: number, total: number, chapter: SurveyChapter }` |
| `chapter-submit` | `submitMode="chapter"` 下每章校验通过准备提交时触发 | `{ chapterIndex: number, payload: Record&lt;string, any&gt; }` |
| `chapter-success` | `submitMode="chapter"` 下章节提交成功时触发 | `{ chapterIndex: number, response: any }` |
| `submit` | 最后一章校验通过准备提交时触发 | `payload: Record&lt;string, any&gt;` |
| `success` | 问卷提交成功时触发（配置 `submitUrl` 时为接口响应，否则为提交载荷） | `res: any` |
| `finish` | 点击结束页完成按钮时触发 | - |

## API

### Props

| 参数 | 说明 | 类型 | 默认值 | 支持全局覆盖 |
| --- | --- | --- | --- | --- |
| `title` | 问卷标题 | _String_ | - | 否 |
| `description` | 问卷说明 / 开场白 | _String_ | - | 否 |
| `questions` | 题目列表或返回题目列表的函数（通过 item.break 拆分为多个章节） | _EnFormItemConfig[] \| (() =&gt; EnFormItemConfig[])_ | - | 否 |
| `data` | 初始答卷数据 | _Record&lt;string, any&gt;_ | - | 否 |
| `showIntro` | 是否显示开场页 | _Boolean_ | - | 否 |
| `showFinish` | 提交后是否显示结束页 | _Boolean_ | - | 否 |
| `submitUrl` | 问卷提交接口 URL（不传时触发 submit / success 事件由外部处理） | _String_ | - | 否 |
| `beforeSubmit` | 提交前拦截/转换回调，返回 false 阻止提交，返回对象则替换提交数据 | _(payload: Record&lt;string, any&gt;) =&gt; boolean \| Record&lt;string, any&gt; \| Promise&lt;boolean \| Record&lt;string, any&gt;&gt;_ | - | 否 |
| `readonly` | 是否只读 | _Boolean_ | - | 否 |
| `disabled` | 是否禁用 | _Boolean_ | - | 否 |
| `formProps` | 透传给章节 EnForm 的附加属性 | _Record&lt;string, any&gt;_ | - | 否 |
| `showProgress` | 是否显示顶部进度条 | _boolean \| undefined_ | `true` | 是 |
| `showStepIndicator` | 是否显示页码指示 | _boolean \| undefined_ | `true` | 是 |
| `startButtonText` | 开场页开始按钮文案 | _String_ | `'开始填写'` | 是 |
| `prevButtonText` | 上一页按钮文案 | _String_ | `'上一页'` | 是 |
| `nextButtonText` | 下一页按钮文案 | _String_ | `'下一页'` | 是 |
| `submitButtonText` | 提交按钮文案 | _String_ | `'提交问卷'` | 是 |
| `finishTitle` | 结束页标题 | _String_ | `'提交成功'` | 是 |
| `finishDescription` | 结束页描述 | _String_ | `'感谢您的参与！'` | 是 |

### EnProvider 全局配置 (`survey`)

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `showProgress` | `true` | 是否显示顶部进度条 |
| `showStepIndicator` | `true` | 是否显示页码指示 |
| `startButtonText` | `'开始填写'` | 开场页开始按钮文案 |
| `prevButtonText` | `'上一页'` | 上一页按钮文案 |
| `nextButtonText` | `'下一页'` | 下一页按钮文案 |
| `submitButtonText` | `'提交问卷'` | 提交问卷按钮文案 |
| `finishTitle` | `'提交成功'` | 结束页标题 |
| `finishDescription` | `'感谢您的参与！'` | 结束页描述文案 |

<!-- API:END -->

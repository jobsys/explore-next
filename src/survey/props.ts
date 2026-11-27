import type { PropType } from 'vue'
import type { EnFormItemConfig } from '../form/types'

export const surveyProps = {
  /** 问卷标题 */
  title: {
    type: String,
    default: '',
  },
  /** 问卷说明 / 开场白 */
  description: {
    type: String,
    default: '',
  },
  /** 题目列表或返回题目列表的函数（通过 item.break 拆分为多个章节） */
  questions: {
    type: [Array, Function] as PropType<EnFormItemConfig[] | (() => EnFormItemConfig[])>,
    default: () => [],
  },
  /** 初始答卷数据 */
  data: {
    type: Object as PropType<Record<string, any>>,
    default: () => ({}),
  },
  /** 是否显示开场页 */
  showIntro: {
    type: Boolean,
    default: false,
  },
  /** 提交后是否显示结束页 */
  showFinish: {
    type: Boolean,
    default: true,
  },
  /** 问卷提交接口 URL（不传时触发 submit / success 事件由外部处理） */
  submitUrl: {
    type: String,
    default: '',
  },
  /** 提交前拦截/转换回调，返回 false 阻止提交，返回对象则替换提交数据 */
  beforeSubmit: {
    type: Function as PropType<
      (payload: Record<string, any>) => boolean | Record<string, any> | Promise<boolean | Record<string, any>>
    >,
    default: undefined,
  },
  /** 是否只读 */
  readonly: {
    type: Boolean,
    default: false,
  },
  /** 是否禁用 */
  disabled: {
    type: Boolean,
    default: false,
  },
  /** 透传给章节 EnForm 的附加属性 */
  formProps: {
    type: Object as PropType<Record<string, any>>,
    default: () => ({}),
  },
  /** 是否显示顶部进度条 */
  showProgress: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 是否显示页码指示 */
  showStepIndicator: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /** 开场页开始按钮文案 */
  startButtonText: {
    type: String,
    default: undefined,
  },
  /** 上一页按钮文案 */
  prevButtonText: {
    type: String,
    default: undefined,
  },
  /** 下一页按钮文案 */
  nextButtonText: {
    type: String,
    default: undefined,
  },
  /** 提交按钮文案 */
  submitButtonText: {
    type: String,
    default: undefined,
  },
  /** 结束页标题 */
  finishTitle: {
    type: String,
    default: undefined,
  },
  /** 结束页描述 */
  finishDescription: {
    type: String,
    default: undefined,
  },
}

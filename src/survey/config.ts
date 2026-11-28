export const surveyNamespace = 'survey'

export interface EnSurveyConfig {
  /** 是否显示顶部进度条 */
  showProgress: boolean
  /** 是否显示页码指示（第 X / N 页） */
  showStepIndicator: boolean
  /** 开场页开始按钮文案 */
  startButtonText: string
  /** 上一页按钮文案 */
  prevButtonText: string
  /** 下一页按钮文案 */
  nextButtonText: string
  /** 提交问卷按钮文案 */
  submitButtonText: string
  /** 结束页标题 */
  finishTitle: string
  /** 结束页描述文案 */
  finishDescription: string
  /** 提交模式：'final' 仅最后一章统一提交，'chapter' 每章提交后进入下一章 */
  submitMode: 'final' | 'chapter'
  /** 是否自动为题目标题添加全局序号（如 1. 标题） */
  showQuestionNumber: boolean
  /** 结束页完成按钮文案 */
  finishButtonText: string
}

export const surveyDefaults: EnSurveyConfig = {
  /** 是否显示顶部进度条 */
  showProgress: true,
  /** 是否显示页码指示 */
  showStepIndicator: true,
  /** 开场页开始按钮文案 */
  startButtonText: '开始填写',
  /** 上一页按钮文案 */
  prevButtonText: '上一页',
  /** 下一页按钮文案 */
  nextButtonText: '下一页',
  /** 提交问卷按钮文案 */
  submitButtonText: '提交问卷',
  /** 结束页标题 */
  finishTitle: '提交成功',
  /** 结束页描述文案 */
  finishDescription: '感谢您的参与！',
  /** 提交模式：'final' 仅最后一章统一提交，'chapter' 每章提交后进入下一章 */
  submitMode: 'final',
  /** 是否自动为题目标题添加全局序号 */
  showQuestionNumber: false,
  /** 结束页完成按钮文案 */
  finishButtonText: '完成',
}

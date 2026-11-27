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
}

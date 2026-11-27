import { computed, defineComponent, reactive, ref, watch } from 'vue'
import { Progress as VarProgress, Result as VarResult, Snackbar } from '@varlet/ui'
import { cloneDeep, isFunction } from 'lodash-es'
import EnButton from '../button/EnButton'
import EnForm from '../form/EnForm'
import type { EnFormExposed, EnFormItemConfig } from '../form/types'
import { useFetch, useProcessStatusSuccess } from '../hooks'
import { useComponentConfig } from '../provider/config'
import { surveyDefaults, surveyNamespace } from './config'
import { surveyProps } from './props'
import './index.less'

export interface SurveyChapter {
  title: string
  items: EnFormItemConfig[]
}

export type SurveyPhase = 'intro' | 'answering' | 'finished'

export function splitQuestionsIntoChapters(questions: EnFormItemConfig[]): SurveyChapter[] {
  if (!questions.length) return []

  const chapters: SurveyChapter[] = []
  let current: SurveyChapter = { title: '', items: [] }

  questions.forEach((item, index) => {
    const hasBreak = Boolean(item.break)
    if (hasBreak && (current.items.length > 0 || index > 0)) {
      if (current.items.length > 0) {
        chapters.push(current)
      }
      current = {
        title: typeof item.break === 'string' ? item.break : '',
        items: [],
      }
    } else if (hasBreak && index === 0 && typeof item.break === 'string') {
      current.title = item.break
    }

    const { break: _ignored, ...cleanItem } = item
    current.items.push(cleanItem)
  })

  if (current.items.length > 0) {
    chapters.push(current)
  }

  return chapters
}

export default defineComponent({
  name: 'EnSurvey',
  props: surveyProps,
  emits: ['start', 'step-change', 'submit', 'success'],
  setup(props, { emit, expose, slots }) {
    const config = useComponentConfig(surveyNamespace, surveyDefaults, props)
    const chapterFormRef = ref<EnFormExposed | null>(null)
    const submitFetcher = reactive({ loading: false })

    const phase = ref<SurveyPhase>(props.showIntro ? 'intro' : 'answering')
    const currentChapterIndex = ref(0)
    const answers = reactive<Record<string, any>>(cloneDeep(props.data || {}))

    watch(
      () => props.data,
      (nextVal) => {
        Object.assign(answers, cloneDeep(nextVal || {}))
      },
      { deep: true }
    )

    const resolvedQuestions = computed<EnFormItemConfig[]>(() =>
      isFunction(props.questions) ? props.questions() : props.questions || []
    )

    const chapters = computed<SurveyChapter[]>(() =>
      splitQuestionsIntoChapters(resolvedQuestions.value)
    )

    const totalChapters = computed(() => Math.max(1, chapters.value.length))
    const currentChapter = computed<SurveyChapter>(
      () => chapters.value[currentChapterIndex.value] || { title: '', items: [] }
    )

    const progressPercent = computed(() => {
      if (phase.value === 'finished') return 100
      if (!chapters.value.length) return 0
      return Math.round(((currentChapterIndex.value + 1) / chapters.value.length) * 100)
    })

    const syncChapterAnswers = () => {
      const formVal = chapterFormRef.value?.getFormStandalone()
      if (formVal && typeof formVal === 'object') {
        Object.assign(answers, formVal)
      }
    }

    const start = () => {
      phase.value = 'answering'
      currentChapterIndex.value = 0
      emit('start')
    }

    const goTo = (index: number) => {
      const bounded = Math.max(0, Math.min(index, chapters.value.length - 1))
      currentChapterIndex.value = bounded
      emit('step-change', {
        current: bounded,
        total: chapters.value.length,
        chapter: chapters.value[bounded],
      })
    }

    const prev = () => {
      syncChapterAnswers()
      if (currentChapterIndex.value > 0) {
        goTo(currentChapterIndex.value - 1)
      }
    }

    const next = async () => {
      const valid = await chapterFormRef.value?.validate()
      if (valid === false) {
        Snackbar.error('请检查当前页必填项')
        return
      }
      syncChapterAnswers()
      if (currentChapterIndex.value < chapters.value.length - 1) {
        goTo(currentChapterIndex.value + 1)
      }
    }

    const submit = async () => {
      const valid = await chapterFormRef.value?.validate()
      if (valid === false) {
        Snackbar.error('请检查当前页必填项')
        return
      }
      syncChapterAnswers()

      let payload: Record<string, any> = cloneDeep(answers)
      if (isFunction(props.beforeSubmit)) {
        const hooked = await props.beforeSubmit(payload)
        if (hooked === false) return
        if (hooked && typeof hooked === 'object') {
          payload = hooked
        }
      }

      emit('submit', payload)

      if (props.submitUrl) {
        try {
          const res = await useFetch(submitFetcher).post(props.submitUrl, payload)
          useProcessStatusSuccess(res, () => {
            if (config.value.showFinish !== false && props.showFinish) {
              phase.value = 'finished'
            }
            emit('success', res)
          })
        } catch {
          Snackbar.error('提交失败，请重试')
        }
      } else {
        if (props.showFinish) {
          phase.value = 'finished'
        }
        emit('success', payload)
      }
    }

    const reset = () => {
      for (const k of Object.keys(answers)) {
        delete answers[k]
      }
      Object.assign(answers, cloneDeep(props.data || {}))
      currentChapterIndex.value = 0
      phase.value = props.showIntro ? 'intro' : 'answering'
    }

    const getAnswers = () => {
      syncChapterAnswers()
      return cloneDeep(answers)
    }

    expose({
      start,
      prev,
      next,
      goTo,
      submit,
      reset,
      getAnswers,
      phase,
      currentChapterIndex,
      totalChapters,
    })

    return () => {
      const cfg = config.value
      const isLast = currentChapterIndex.value >= chapters.value.length - 1

      if (phase.value === 'intro') {
        return (
          <div class="en-survey en-survey--intro">
            <div class="en-survey__card">
              {slots.intro ? (
                slots.intro({ start })
              ) : (
                <>
                  {props.title && <h2 class="en-survey__intro-title">{props.title}</h2>}
                  {props.description && (
                    <p class="en-survey__intro-desc">{props.description}</p>
                  )}
                </>
              )}
              <div class="en-survey__intro-action">
                <EnButton
                  type="primary"
                  block
                  buttonProps={{ elevation: false }}
                  onClick={start}
                >
                  {cfg.startButtonText}
                </EnButton>
              </div>
            </div>
          </div>
        )
      }

      if (phase.value === 'finished') {
        return (
          <div class="en-survey en-survey--finished">
            <div class="en-survey__card">
              {slots.finish ? (
                slots.finish({ reset, answers: cloneDeep(answers) })
              ) : (
                <VarResult
                  type="success"
                  title={cfg.finishTitle}
                  description={cfg.finishDescription}
                />
              )}
            </div>
          </div>
        )
      }

      return (
        <div class="en-survey">
          {(props.title || cfg.showProgress || cfg.showStepIndicator) && (
            <div class="en-survey__header">
              <div class="en-survey__header-top">
                {props.title && <span class="en-survey__title">{props.title}</span>}
                {cfg.showStepIndicator && (
                  <span class="en-survey__step">
                    第 {currentChapterIndex.value + 1} / {totalChapters.value} 页
                  </span>
                )}
              </div>
              {cfg.showProgress && (
                <VarProgress
                  mode="linear"
                  value={progressPercent.value}
                  lineWidth={4}
                  track
                />
              )}
              {currentChapter.value.title && (
                <div class="en-survey__chapter-title">{currentChapter.value.title}</div>
              )}
            </div>
          )}

          <div class="en-survey__body">
            <EnForm
              key={currentChapterIndex.value}
              ref={chapterFormRef}
              inset
              form={currentChapter.value.items}
              data={answers}
              readonly={props.readonly}
              disabled={props.disabled}
              {...props.formProps}
            >
              {slots}
            </EnForm>
          </div>

          {!props.readonly && (
            <div class="en-survey__actions">
              {currentChapterIndex.value > 0 && (
                <EnButton
                  type="default"
                  block
                  buttonProps={{ elevation: false }}
                  onClick={prev}
                >
                  {cfg.prevButtonText}
                </EnButton>
              )}

              {!isLast ? (
                <EnButton
                  type="primary"
                  block
                  buttonProps={{ elevation: false }}
                  onClick={next}
                >
                  {cfg.nextButtonText}
                </EnButton>
              ) : (
                <EnButton
                  type="primary"
                  block
                  fetcher={submitFetcher}
                  disabled={props.disabled}
                  buttonProps={{ elevation: false }}
                  onClick={submit}
                >
                  {cfg.submitButtonText}
                </EnButton>
              )}
            </div>
          )}
        </div>
      )
    }
  },
})

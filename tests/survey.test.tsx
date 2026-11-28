import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { nextTick, ref } from 'vue'
import { EnForm } from '../src/form'
import { EnProvider } from '../src/provider'
import { EnSurvey } from '../src/survey'
import { splitQuestionsIntoChapters } from '../src/survey/EnSurvey'

describe('Matrix form items in EnForm', () => {
  it('renders matrix-radio, matrix-scale, and matrix-checkbox and validates required rows', async () => {
    const formRef = ref<any>(null)
    const items = [
      {
        key: 'mr',
        title: '矩阵单选',
        type: 'matrix-radio',
        required: true,
        rows: ['项目A', '项目B'],
        options: ['差', '良', '优'],
      },
      {
        key: 'ms',
        title: '矩阵量表',
        type: 'matrix-scale',
        rows: ['清晰度'],
        level: 5,
      },
      {
        key: 'mc',
        title: '矩阵多选',
        type: 'matrix-checkbox',
        rows: ['渠道'],
        options: ['线上', '线下'],
      },
    ]

    const wrapper = mount({
      setup() {
        return () => <EnForm ref={formRef} form={items} />
      },
    })

    await nextTick()
    expect(wrapper.findAll('.en-matrix').length).toBe(3)
    expect(wrapper.text()).toContain('项目A')
    expect(wrapper.text()).toContain('项目B')
    expect(wrapper.text()).toContain('5')

    // Missing required rows -> validate should fail
    const validBefore = await formRef.value.validate()
    expect(validBefore).toBe(false)

    formRef.value.setForm({
      mr: { 项目A: '优', 项目B: '良' },
      ms: { 清晰度: 4 },
      mc: { 渠道: ['线上', '线下'] },
    })
    await nextTick()

    const validAfter = await formRef.value.validate()
    expect(validAfter).toBe(true)
  })
})

describe('EnSurvey', () => {
  it('splits questions into chapters on break', () => {
    const chapters = splitQuestionsIntoChapters([
      { key: 'q1', title: 'Q1', break: '第一章' },
      { key: 'q2', title: 'Q2' },
      { key: 'q3', title: 'Q3', break: '第二章' },
    ])
    expect(chapters.length).toBe(2)
    expect(chapters[0].title).toBe('第一章')
    expect(chapters[0].items.map((i) => i.key)).toEqual(['q1', 'q2'])
    expect(chapters[1].title).toBe('第二章')
    expect(chapters[1].items.map((i) => i.key)).toEqual(['q3'])
  })

  it('walks through intro -> chapters -> validation gate -> submit -> finished and respects EnProvider', async () => {
    const onSuccess = vi.fn()
    const wrapper = mount({
      setup() {
        return () => (
          <EnProvider
            config={{
              survey: {
                startButtonText: '立即开始',
                finishTitle: '问卷已完成',
              },
            }}
          >
            <EnSurvey
              title="满意度调查"
              description="说明文字"
              showIntro={true}
              questions={[
                { key: 'name', title: '姓名', required: true, break: '基本信息' },
                {
                  key: 'score',
                  title: '评分',
                  type: 'matrix-scale',
                  rows: ['体验'],
                  level: 3,
                  break: '体验评价',
                },
              ]}
              onSuccess={onSuccess}
            />
          </EnProvider>
        )
      },
    })

    // Intro phase
    expect(wrapper.text()).toContain('立即开始')
    await wrapper.find('.en-survey__intro-action button').trigger('click')
    await nextTick()

    // Chapter 1
    expect(wrapper.text()).toContain('第 1 / 2 页')
    expect(wrapper.text()).toContain('基本信息')

    // Click next without filling required 'name' -> stays on chapter 1
    await wrapper.find('.en-survey__actions button').trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('第 1 / 2 页')

    // Fill 'name' and advance to chapter 2
    await wrapper.find('input').setValue('张三')
    await nextTick()
    await wrapper.find('.en-survey__actions button').trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('第 2 / 2 页')
    expect(wrapper.text()).toContain('体验评价')

    // Submit on chapter 2
    const actionBtns = wrapper.findAll('.en-survey__actions button')
    await actionBtns[actionBtns.length - 1].trigger('click')
    await flushPromises()

    expect(onSuccess).toHaveBeenCalledTimes(1)
    expect(onSuccess.mock.calls[0][0].name).toBe('张三')
    expect(wrapper.text()).toContain('问卷已完成')
  })

  it('adds global 1-based question numbers across chapters when showQuestionNumber is true', () => {
    const chapters = splitQuestionsIntoChapters(
      [
        { key: 'q1', title: 'Q1', break: '第一章' },
        { key: 'q2', title: 'Q2' },
        { key: 'q3', title: 'Q3', break: '第二章' },
      ],
      { showQuestionNumber: true }
    )
    expect(chapters[0].items.map((i) => i.title)).toEqual(['1. Q1', '2. Q2'])
    expect(chapters[1].items.map((i) => i.title)).toEqual(['3. Q3'])
  })

  it('wraps submitted payload with slug when slug is provided', async () => {
    const onSubmit = vi.fn()
    const onSuccess = vi.fn()
    const wrapper = mount({
      setup() {
        return () => (
          <EnSurvey
            slug="survey-001"
            showQuestionNumber={true}
            questions={[{ key: 'name', title: '姓名', required: true }]}
            onSubmit={onSubmit}
            onSuccess={onSuccess}
          />
        )
      },
    })

    await nextTick()
    expect(wrapper.text()).toContain('1. 姓名')

    await wrapper.find('input').setValue('李四')
    await nextTick()
    await wrapper.find('.en-survey__actions button').trigger('click')
    await flushPromises()

    expect(onSubmit).toHaveBeenCalledWith({
      slug: 'survey-001',
      answers: { name: '李四' },
    })
    expect(onSuccess).toHaveBeenCalledWith({
      slug: 'survey-001',
      answers: { name: '李四' },
    })
  })

  it('starts from startChapter (1-based) including after clicking start on intro', async () => {
    const wrapper = mount({
      setup() {
        return () => (
          <EnSurvey
            title="续填问卷"
            showIntro={true}
            startChapter={2}
            questions={[
              { key: 'q1', title: '第一题', break: '第一章' },
              { key: 'q2', title: '第二题', break: '第二章' },
              { key: 'q3', title: '第三题', break: '第三章' },
            ]}
          />
        )
      },
    })

    await wrapper.find('.en-survey__intro-action button').trigger('click')
    await nextTick()
    expect(wrapper.text()).toContain('第 2 / 3 页')
    expect(wrapper.text()).toContain('第二章')
  })

  it('supports submitMode="chapter" and blocks chapter advance when beforeSubmit returns false', async () => {
    const onChapterSubmit = vi.fn()
    const onChapterSuccess = vi.fn()
    const onSuccess = vi.fn()
    const beforeSubmit = vi
      .fn()
      .mockReturnValueOnce(false)
      .mockImplementation((payload) => payload)

    const wrapper = mount({
      setup() {
        return () => (
          <EnSurvey
            slug={42}
            submitMode="chapter"
            beforeSubmit={beforeSubmit}
            questions={[
              { key: 'q1', title: '第一题', break: '第一章' },
              { key: 'q2', title: '第二题', break: '第二章' },
            ]}
            onChapter-submit={onChapterSubmit}
            onChapter-success={onChapterSuccess}
            onSuccess={onSuccess}
          />
        )
      },
    })

    await nextTick()
    await wrapper.find('input').setValue('答案1')
    await nextTick()

    // First click blocked by beforeSubmit returning false
    await wrapper.find('.en-survey__actions button').trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('第 1 / 2 页')
    expect(onChapterSubmit).not.toHaveBeenCalled()

    // Second click proceeds to chapter 2 and emits chapter-submit / chapter-success
    await wrapper.find('.en-survey__actions button').trigger('click')
    await flushPromises()
    expect(onChapterSubmit).toHaveBeenCalledWith({
      chapterIndex: 0,
      payload: { slug: 42, answers: { q1: '答案1' } },
    })
    expect(onChapterSuccess).toHaveBeenCalledWith({
      chapterIndex: 0,
      response: { slug: 42, answers: { q1: '答案1' } },
    })
    expect(wrapper.text()).toContain('第 2 / 2 页')

    // Fill chapter 2 and submit
    await wrapper.find('input').setValue('答案2')
    await nextTick()
    const actionBtns = wrapper.findAll('.en-survey__actions button')
    await actionBtns[actionBtns.length - 1].trigger('click')
    await flushPromises()

    expect(onSuccess).toHaveBeenCalledWith({
      slug: 42,
      answers: { q2: '答案2' },
    })
  })

  it('renders finish button by default on finished phase, emits finish, and hides when showFinishButton is false', async () => {
    const onFinish = vi.fn()
    const wrapper = mount({
      setup() {
        return () => (
          <EnSurvey
            questions={[{ key: 'q1', title: '第一题' }]}
            onFinish={onFinish}
          />
        )
      },
    })

    await nextTick()
    await wrapper.find('.en-survey__actions button').trigger('click')
    await flushPromises()

    const finishBtn = wrapper.find('.en-survey__finish-action button')
    expect(finishBtn.exists()).toBe(true)
    expect(finishBtn.text()).toContain('完成')

    await finishBtn.trigger('click')
    expect(onFinish).toHaveBeenCalledTimes(1)

    const hiddenWrapper = mount({
      setup() {
        return () => (
          <EnSurvey
            showFinishButton={false}
            questions={[{ key: 'q1', title: '第一题' }]}
          />
        )
      },
    })

    await nextTick()
    await hiddenWrapper.find('.en-survey__actions button').trigger('click')
    await flushPromises()
    expect(hiddenWrapper.find('.en-survey__finish-action').exists()).toBe(false)
  })
})

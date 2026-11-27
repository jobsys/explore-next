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
})

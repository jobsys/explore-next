import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { nextTick, ref } from 'vue'
import { EnField, EnForm, normalizeRules, useAddressFullCode, useAddressNameFormCode } from '../src/form'
import { EnProvider, EnThemeProvider } from '../src/provider'
import type { EnFormExposed, EnFormItemConfig } from '../src/form/types'

describe('EnForm utilities & address helpers', () => {
  it('normalizes both Vant-style rule objects and Varlet-style validator functions', async () => {
    const rules = normalizeRules(
      [
        { pattern: /^1\d{10}$/, message: '手机号格式错误' },
        (v: any) => (String(v).endsWith('0') ? true : '必须以0结尾'),
      ],
      true,
      '手机号'
    )

    expect(rules).toHaveLength(3)
    expect(await rules[0]('')).toBe('请填写手机号')
    expect(await rules[1]('123')).toBe('手机号格式错误')
    expect(await rules[2]('13800138001')).toBe('必须以0结尾')
    expect(await rules[2]('13800138000')).toBe(true)
  })

  it('resolves address full codes and names from built-in addressData', () => {
    expect(useAddressFullCode('440113')).toEqual(['440000', '440100', '440113'])
    const names = useAddressNameFormCode('440113')
    expect(names).toHaveLength(3)
    expect(names[0]).toContain('广东')
  })
})

describe('EnForm component', () => {
  it('initializes schema, evaluates computed formula fields, handles match/hidden, and tracks isDirty', async () => {
    const formRef = ref<EnFormExposed | null>(null)
    const beforeSubmit = vi.fn(({ formatForm }) => {
      expect(formatForm.total).toBe(150)
      return false
    })

    const schema: EnFormItemConfig[] = [
      { key: 'a', title: '分数A', type: 'number', defaultValue: 60 },
      { key: 'b', title: '分数B', type: 'number', defaultValue: 90 },
      { key: 'total', title: '总分', type: 'computed', formula: 'SUM([a], [b])' },
      { key: 'showExtra', title: '开启附加项', type: 'switch', defaultValue: false },
      {
        key: 'remark',
        title: '备注',
        hidden: (f) => !f.showExtra,
      },
    ]

    const wrapper = mount({
      setup() {
        return () => (
          <EnProvider config={{ form: { submitButtonText: '确认提交', inset: true } }}>
            <EnForm ref={formRef} form={schema} beforeSubmit={beforeSubmit} />
          </EnProvider>
        )
      },
    })

    await nextTick()
    expect(wrapper.find('.en-form--inset').exists()).toBe(true)
    expect(wrapper.text()).toContain('确认提交')
    expect(formRef.value?.getField('total')).toBe(150)
    expect(formRef.value?.isDirty()).toBe(false)
    expect(wrapper.text()).not.toContain('备注')

    formRef.value?.setForm({ a: 100, showExtra: true })
    await nextTick()
    expect(formRef.value?.getField('total')).toBe(190)
    expect(formRef.value?.isDirty()).toBe(true)
    expect(wrapper.text()).toContain('备注')

    formRef.value?.setForm({ a: 60 })
    await nextTick()
    await formRef.value?.submit()
    expect(beforeSubmit).toHaveBeenCalledTimes(1)

    formRef.value?.reset()
    await nextTick()
    expect(formRef.value?.getField('a')).toBe(60)
    expect(formRef.value?.isDirty()).toBe(false)
  })

  it('mounts full field matrix (input, select, date, datetime, address, radio, rate, switch, computed) without Transition errors', async () => {
    const schema: EnFormItemConfig[] = [
      { key: 'name', title: '姓名', required: true, help: '请输入真实姓名' },
      { key: 'gender', title: '性别', type: 'radio', options: ['男', '女'] },
      { key: 'college', title: '学院', type: 'select', options: ['计算机学院', '软件学院'] },
      { key: 'birthday', title: '出生日期', type: 'date' },
      { key: 'meetingTime', title: '预约时间', type: 'datetime' },
      { key: 'region', title: '所在地区', type: 'address', level: 3 },
      { key: 'rate', title: '满意度', type: 'rate', defaultValue: 4 },
      { key: 'agree', title: '开启通知', type: 'switch', defaultValue: true },
    ]

    const wrapper = mount(EnForm, {
      props: { form: schema, inset: true },
    })
    await nextTick()
    expect(wrapper.find('.en-form').exists()).toBe(true)
    expect(wrapper.findAll('.en-field').length).toBeGreaterThanOrEqual(5)
  })

  it('commits EnAddress selection on confirm and displays formatted region text', async () => {
    const schema: EnFormItemConfig[] = [
      { key: 'region', title: '所在地区', type: 'address', level: 3 },
    ]
    const wrapper = mount(EnForm, {
      props: { form: schema },
      attachTo: document.body,
    })
    await nextTick()

    await wrapper.find('.en-field--picker').trigger('click')
    await nextTick()

    const confirmBtn = Array.from(document.body.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('确定')
    )
    expect(confirmBtn).toBeTruthy()
    confirmBtn!.click()
    await nextTick()

    const inputEl = wrapper.find('input').element as HTMLInputElement
    expect(inputEl.value).toContain('广东省')
    wrapper.unmount()
  })

  it('clears required validation error on EnSelect after selecting a value', async () => {
    const formRef = ref<EnFormExposed | null>(null)
    const schema: EnFormItemConfig[] = [
      {
        key: 'college',
        title: '学院',
        type: 'select',
        required: true,
        options: ['计算机学院', '软件学院'],
      },
    ]
    const wrapper = mount(
      {
        setup() {
          return () => <EnForm ref={formRef} form={schema} />
        },
      },
      { attachTo: document.body }
    )
    await nextTick()

    // Trigger validation when empty -> shows error
    const validBefore = await formRef.value?.validate()
    expect(validBefore).toBe(false)
    await nextTick()
    expect(wrapper.text()).toContain('请选择学院')

    // Selecting a value updates modelValue and should clear the error
    formRef.value?.setForm({ college: '计算机学院' })
    await flushPromises()
    await nextTick()

    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('计算机学院')
    expect(wrapper.text()).not.toContain('请选择学院')
    expect(await formRef.value?.validate()).toBe(true)

    // Clicking clear icon clears value and triggers validation on required field
    const clearBtn = wrapper.find('.en-field__clear')
    expect(clearBtn.exists()).toBe(true)
    await clearBtn.trigger('click')
    await flushPromises()
    await nextTick()

    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('')
    expect(formRef.value?.getField('college')).toBe('')
    expect(wrapper.text()).toContain('请选择学院')
    wrapper.unmount()
  })

  it('supports soft variant directly and via EnProvider global config', async () => {
    const directWrapper = mount(EnField, {
      props: {
        modelValue: '',
        label: '请假事由',
        placeholder: '简明扼要说明请假原因',
        required: true,
        variant: 'soft',
      },
    })
    await nextTick()

    expect(directWrapper.find('.en-field--soft').exists()).toBe(true)
    expect(directWrapper.find('.en-field__label').text()).toContain('请假事由')
    expect(directWrapper.find('.en-field__required').exists()).toBe(true)
    expect(directWrapper.find('input').attributes('placeholder')).toBe('简明扼要说明请假原因')
    directWrapper.unmount()

    const items: EnFormItemConfig[] = [
      { key: 'reason', title: '事由', type: 'input', required: true },
      { key: 'is_out', title: '是否离校', type: 'switch' },
    ]
    const providerWrapper = mount(EnProvider, {
      props: { config: { form: { fieldVariant: 'soft' } } },
      slots: {
        default: () => (
          <>
            <EnField modelValue="" label="独立字段" placeholder="输入内容" />
            <EnForm form={items} />
          </>
        ),
      },
    })
    await nextTick()

    expect(providerWrapper.findAll('.en-field--soft').length).toBe(2)
    expect(providerWrapper.find('.en-field-shell--soft').exists()).toBe(true)
    providerWrapper.unmount()
  })

  it('enables soft variant automatically under EnThemeProvider preset="soft" and allows explicit override', async () => {
    const items: EnFormItemConfig[] = [
      { key: 'reason', title: '事由', type: 'input' },
      { key: 'is_out', title: '是否离校', type: 'switch' },
    ]

    const wrapper = mount({
      setup() {
        return () => (
          <EnThemeProvider preset="soft">
            <EnField class="theme-soft-field" modelValue="" label="全局柔和" placeholder="输入" />
            <EnField
              class="override-field"
              modelValue=""
              label="局部覆盖"
              variant="outlined"
              placeholder="输入"
            />
            <EnForm class="theme-soft-form" form={items} />
            <EnForm class="override-form" form={items} fieldVariant="standard" />
          </EnThemeProvider>
        )
      },
    })
    await nextTick()

    expect(wrapper.find('.theme-soft-field').classes()).toContain('en-field--soft')
    expect(wrapper.find('.override-field').classes()).not.toContain('en-field--soft')
    expect(wrapper.find('.theme-soft-form .en-field--soft').exists()).toBe(true)
    expect(wrapper.find('.theme-soft-form .en-field-shell--soft').exists()).toBe(true)
    expect(wrapper.find('.override-form .en-field--soft').exists()).toBe(false)
    expect(wrapper.find('.override-form .en-field-shell--soft').exists()).toBe(false)

    wrapper.unmount()
  })
})

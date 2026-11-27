import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { nextTick, ref } from 'vue'
import { EnCopy } from '../src/copy'
import { EnPassword } from '../src/password'
import { EnProvider } from '../src/provider'

describe('EnCopy', () => {
  it('renders text and icon, invokes custom copy and emits copied', async () => {
    const customCopy = vi.fn().mockResolvedValue(undefined)
    const onCopied = vi.fn()

    const wrapper = mount({
      setup() {
        return () => (
          <EnProvider config={{ copy: { copy: customCopy } }}>
            <EnCopy text="2026010101" onCopied={onCopied} />
          </EnProvider>
        )
      },
    })

    expect(wrapper.text()).toContain('2026010101')
    expect(wrapper.find('.en-copy__icon').exists()).toBe(true)

    await wrapper.find('.en-copy').trigger('click')
    await flushPromises()

    expect(customCopy).toHaveBeenCalledWith('2026010101')
    expect(onCopied).toHaveBeenCalledWith('2026010101')
  })

  it('respects EnProvider showIcon override', () => {
    const wrapper = mount({
      setup() {
        return () => (
          <EnProvider config={{ copy: { showIcon: false } }}>
            <EnCopy text="SP-001" />
          </EnProvider>
        )
      },
    })

    expect(wrapper.find('.en-copy__icon').exists()).toBe(false)
  })
})

describe('EnPassword', () => {
  it('computes 0-4 strength, validates length/requirements, and toggles visibility', async () => {
    const pwdRef = ref<any>(null)
    const val = ref('')

    const wrapper = mount({
      setup() {
        return () => (
          <EnPassword
            ref={pwdRef}
            modelValue={val.value}
            onUpdate:modelValue={(v: string) => (val.value = v)}
          />
        )
      },
    })

    // Empty shows no error
    expect(wrapper.find('.en-password__error').exists()).toBe(false)
    expect(pwdRef.value.strength).toBe(0)
    expect(pwdRef.value.isValid).toBe(false)

    // Short password
    await wrapper.find('.var-input__input').setValue('abc')
    await nextTick()
    expect(pwdRef.value.strength).toBe(1)
    expect(wrapper.find('.en-password__error').text()).toContain('不能少于 6 个字符')

    // Meets min length but missing upper & symbol
    await wrapper.find('.var-input__input').setValue('abc123')
    await nextTick()
    expect(pwdRef.value.strength).toBe(2)
    expect(wrapper.find('.en-password__error').text()).toContain('大写字母和特殊符号')

    // Meets all 4 requirements
    await wrapper.find('.var-input__input').setValue('Abc123!@#')
    await nextTick()
    expect(pwdRef.value.strength).toBe(4)
    expect(pwdRef.value.isValid).toBe(true)
    expect(wrapper.find('.en-password__error').exists()).toBe(false)

    // Toggle password visibility
    expect(wrapper.find('.var-input__input').attributes('type')).toBe('password')
    await wrapper.find('.en-password__eye-btn').trigger('click')
    await nextTick()
    expect(wrapper.find('.var-input__input').attributes('type')).toBe('text')
  })

  it('respects EnProvider password overrides', async () => {
    const pwdRef = ref<any>(null)
    const wrapper = mount({
      setup() {
        return () => (
          <EnProvider
            config={{
              password: {
                min: 4,
                strengthRules: { require: ['digit', 'lower'] },
              },
            }}
          >
            <EnPassword ref={pwdRef} modelValue="ab12" />
          </EnProvider>
        )
      },
    })

    await nextTick()
    expect(pwdRef.value.isValid).toBe(true)
    expect(wrapper.find('.en-password__error').exists()).toBe(false)
  })
})

import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, ref } from 'vue'
import { EnSegmented } from '../src/segmented'
import { EnProvider } from '../src/provider'

describe('EnSegmented', () => {
  it('renders options, badges and updates modelValue on click', async () => {
    const value = ref('ongoing')
    const wrapper = mount({
      setup() {
        return () => (
          <EnSegmented
            modelValue={value.value}
            onUpdate:modelValue={(v: string | number) => {
              value.value = String(v)
            }}
            options={[
              { label: '进行中', value: 'ongoing', badge: 12 },
              { label: '未开始', value: 'upcoming', badge: 0 },
              { label: '已结束', value: 'ended', badge: 4 },
            ]}
          />
        )
      },
    })

    const items = wrapper.findAll('.en-segmented__item')
    expect(items).toHaveLength(3)
    expect(items[0].classes()).toContain('is-active')
    expect(items[0].find('.en-segmented__badge').text()).toBe('12')
    expect(items[1].find('.en-segmented__badge').text()).toBe('0')

    await items[2].trigger('click')
    expect(value.value).toBe('ended')
    await nextTick()
    expect(items[2].classes()).toContain('is-active')
  })

  it('blocks selection on disabled item and disabled component', async () => {
    const onChange = vi.fn()
    const wrapper = mount(EnSegmented, {
      props: {
        modelValue: 'a',
        options: [
          { label: 'A', value: 'a' },
          { label: 'B', value: 'b', disabled: true },
        ],
        onChange,
      },
    })

    const items = wrapper.findAll('.en-segmented__item')
    await items[1].trigger('click')
    expect(onChange).not.toHaveBeenCalled()

    await wrapper.setProps({ disabled: true })
    await items[0].trigger('click')
    expect(wrapper.find('.en-segmented--disabled').exists()).toBe(true)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('supports keyboard navigation and hover/focus gliding thumb', async () => {
    const value = ref('a')
    const wrapper = mount({
      setup() {
        return () => (
          <EnSegmented
            modelValue={value.value}
            onUpdate:modelValue={(v: string | number) => {
              value.value = String(v)
            }}
            options={[
              { label: 'A', value: 'a' },
              { label: 'B', value: 'b', disabled: true },
              { label: 'C', value: 'c' },
            ]}
          />
        )
      },
    })

    const items = wrapper.findAll('.en-segmented__item')
    await items[0].trigger('focus')
    expect(wrapper.find('.en-segmented__hover-thumb').classes()).toContain('is-visible')

    await items[0].trigger('keydown', { key: 'ArrowRight' })
    expect(value.value).toBe('c')

    await wrapper.find('.en-segmented').trigger('pointerleave')
    expect(wrapper.find('.en-segmented__hover-thumb').classes()).not.toContain('is-visible')
  })

  it('supports custom label slot, EnProvider defaults and exposed resize()', () => {
    const wrapper = mount({
      setup() {
        return () => (
          <EnProvider config={{ segmented: { size: 'large', shape: 'default', block: true } }}>
            <EnSegmented
              modelValue="one"
              options={[{ label: 'One', value: 'one' }, 'two']}
              v-slots={{
                label: ({ option }: any) => <span class="custom-label">{`#${option.label}`}</span>,
              }}
            />
          </EnProvider>
        )
      },
    })

    expect(wrapper.find('.en-segmented').classes()).toContain('en-segmented--large')
    expect(wrapper.find('.en-segmented').classes()).toContain('en-segmented--default')
    expect(wrapper.find('.en-segmented').classes()).toContain('en-segmented--block')
    expect(wrapper.findAll('.custom-label')[0].text()).toBe('#One')
    expect(wrapper.findAll('.custom-label')[1].text()).toBe('#two')

    const seg = wrapper.findComponent(EnSegmented)
    expect(typeof (seg.vm as any).resize).toBe('function')
    ;(seg.vm as any).resize()
  })
})

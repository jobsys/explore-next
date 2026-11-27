import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { reactive } from 'vue'
import { EnButton } from '../src/button'
import { EnProvider, EnThemeProvider } from '../src/provider'

describe('EnButton', () => {
  it('renders text and binds fetcher.loading', async () => {
    const fetcher = reactive({ loading: false })
    const wrapper = mount(EnButton, {
      props: {
        type: 'primary',
        text: '提交',
        fetcher,
      },
    })

    expect(wrapper.text()).toContain('提交')
    expect(wrapper.find('.var-button--loading').exists()).toBe(false)

    fetcher.loading = true
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.var-button--loading').exists()).toBe(true)
  })

  it('respects EnProvider global defaults and allows instance override', () => {
    const wrapper = mount({
      setup() {
        return () => (
          <EnProvider config={{ button: { size: 'large', type: 'danger', text: '全局文案' } }}>
            <EnButton class="btn-global" />
            <EnButton class="btn-override" size="small" round={true} type="success" text="覆盖文案" />
          </EnProvider>
        )
      },
    })

    const globalBtn = wrapper.find('.btn-global')
    expect(globalBtn.text()).toContain('全局文案')
    expect(globalBtn.classes()).toContain('var-button--danger')
    expect(globalBtn.classes()).toContain('var-button--large')
    expect(globalBtn.classes()).not.toContain('var-button--round')

    const overrideBtn = wrapper.find('.btn-override')
    expect(overrideBtn.text()).toContain('覆盖文案')
    expect(overrideBtn.classes()).toContain('var-button--success')
    expect(overrideBtn.classes()).toContain('var-button--small')
    expect(overrideBtn.classes()).toContain('var-button--round')
  })

  it('disables elevation by default under EnThemeProvider preset="soft" and allows buttonProps override', () => {
    const wrapper = mount({
      setup() {
        return () => (
          <EnThemeProvider preset="soft">
            <EnButton class="soft-btn" type="primary" text="柔和按钮" />
            <EnButton
              class="elevated-btn"
              type="primary"
              text="带阴影按钮"
              buttonProps={{ elevation: true }}
            />
          </EnThemeProvider>
        )
      },
    })

    expect(wrapper.find('.soft-btn').classes()).not.toContain('var-elevation--2')
    expect(wrapper.find('.elevated-btn').classes()).toContain('var-elevation--2')
    wrapper.unmount()
  })
})

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { EnProvider } from '../src/provider'
import { EnSignaturePad } from '../src/signature-pad'

describe('EnSignaturePad', () => {
  let hasDrawn = false
  let toDataUrlSpy: { mockRestore: () => void }

  beforeEach(() => {
    hasDrawn = false
    toDataUrlSpy = vi
      .spyOn(HTMLCanvasElement.prototype, 'toDataURL')
      .mockImplementation(function (this: HTMLCanvasElement) {
        if (hasDrawn && this.parentElement?.classList.contains('var-signature')) {
          return 'data:image/png;base64,MOCK_SIG'
        }
        return 'data:image/png;base64,EMPTY'
      })
  })

  afterEach(() => {
    toDataUrlSpy.mockRestore()
  })

  it('opens, blocks empty save, enforces agreement, and emits save dataUrl', async () => {
    const onSave = vi.fn()
    const wrapper = mount(EnSignaturePad, {
      props: {
        agreement: '同意条款',
        onSave,
      },
    })

    ;(wrapper.vm as any).open()
    await nextTick()
    await nextTick()

    // Empty save should not emit
    ;(wrapper.vm as any).save()
    expect(onSave).not.toHaveBeenCalled()
    expect((wrapper.vm as any).isEmpty()).toBe(true)

    // Placeholder visible initially, hides on start, reappears on clear()
    expect(document.body.querySelector('.en-signature-pad__placeholder')).not.toBeNull()
    const signatureComp = wrapper.findComponent({ name: 'VarSignature' })
    expect(signatureComp.exists()).toBe(true)
    signatureComp.vm.$emit('start')
    await nextTick()
    expect(document.body.querySelector('.en-signature-pad__placeholder')).toBeNull()

    ;(wrapper.vm as any).clear()
    await nextTick()
    expect(document.body.querySelector('.en-signature-pad__placeholder')).not.toBeNull()

    // Simulate user drawing
    hasDrawn = true
    expect((wrapper.vm as any).isEmpty()).toBe(false)

    // Without agreement checked, save should not emit
    ;(wrapper.vm as any).save()
    expect(onSave).not.toHaveBeenCalled()

    // Check agreement checkbox
    const checkboxComp = wrapper.findComponent({ name: 'VarCheckbox' })
    expect(checkboxComp.exists()).toBe(true)
    checkboxComp.vm.$emit('update:modelValue', true)
    await nextTick()
    ;(wrapper.vm as any).save()
    await nextTick()

    expect(onSave).toHaveBeenCalledWith('data:image/png;base64,MOCK_SIG')

    // Reopening while canvas still has strokes should keep placeholder hidden
    ;(wrapper.vm as any).open()
    await nextTick()
    expect(document.body.querySelector('.en-signature-pad__placeholder')).toBeNull()

    wrapper.unmount()
  })

  it('supports readonly preset and EnProvider global overrides', async () => {
    const wrapper = mount({
      setup() {
        return () => (
          <EnProvider
            config={{
              signaturePad: {
                title: '全局签名标题',
                closeText: '关闭预览',
              },
            }}
          >
            <EnSignaturePad show={true} readonly preset="data:image/png;base64,PRESET" />
          </EnProvider>
        )
      },
    })

    await nextTick()

    expect(document.body.textContent).toContain('全局签名标题')
    expect(document.body.textContent).toContain('关闭预览')
    const previewImg = document.body.querySelector(
      '.en-signature-pad__preview'
    ) as HTMLImageElement | null
    expect(previewImg).not.toBeNull()
    expect(previewImg?.getAttribute('src')).toBe('data:image/png;base64,PRESET')
    expect(wrapper.findComponent({ name: 'VarSignature' }).exists()).toBe(false)

    wrapper.unmount()
  })
})

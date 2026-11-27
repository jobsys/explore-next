import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, markRaw, nextTick, ref } from 'vue'
import { EnFilePreview, getFileExtension, getPreviewKind } from '../src/file-preview'
import { EnProvider } from '../src/provider'
import { EnUploader } from '../src/uploader'

const FakeRenderer = markRaw(
  defineComponent({
    name: 'FakeRenderer',
    props: ['url', 'filename', 'options'],
    setup(props) {
      return () => (
        <div
          class="fake-renderer"
          data-filename={props.filename}
          data-theme={props.options?.theme}
          data-touch={String(props.options?.mobile?.enableTouch)}
        >
          {props.url}
        </div>
      )
    },
  })
)

afterEach(() => {
  document.body.innerHTML = ''
})

describe('file-preview utils', () => {
  it('extracts extension from path, name, and signed url', () => {
    expect(getFileExtension({ path: 'private/合同.DOCX' })).toBe('docx')
    expect(getFileExtension({ url: '/api/download?path=private%2F报价.xlsx&sign=1' })).toBe('xlsx')
    expect(getFileExtension({ url: 'https://x/a.PDF?token=1' })).toBe('pdf')
    expect(getFileExtension({ name: '演示.pptx' })).toBe('pptx')
  })

  it('distinguishes image, document, and other kinds', () => {
    expect(getPreviewKind('png')).toBe('image')
    expect(getPreviewKind('jpg')).toBe('image')
    expect(getPreviewKind('pdf')).toBe('document')
    expect(getPreviewKind('docx')).toBe('document')
    expect(getPreviewKind('xlsx')).toBe('document')
    expect(getPreviewKind('zip')).toBe('other')
    expect(getPreviewKind('')).toBe('other')
  })
})

describe('EnFilePreview', () => {
  it('renders document via injected renderer and reads EnProvider config', async () => {
    const wrapper = mount({
      setup() {
        return () => (
          <EnProvider
            config={{
              filePreview: {
                renderer: FakeRenderer,
                options: { theme: 'dark' },
              },
            }}
          >
            <EnFilePreview open={true} url="/files/contract.docx" name="contract.docx" />
          </EnProvider>
        )
      },
      attachTo: document.body,
    })

    await nextTick()
    const el = document.body.querySelector('.fake-renderer')
    expect(el).not.toBeNull()
    expect(el?.textContent).toContain('/files/contract.docx')
    expect(el?.getAttribute('data-filename')).toBe('contract.docx')
    expect(el?.getAttribute('data-theme')).toBe('dark')
    expect(el?.getAttribute('data-touch')).toBe('true')
    wrapper.unmount()
  })

  it('shows loading, image fallback, unsupported fallback, and supports imperative open/close', async () => {
    const previewRef = ref<any>(null)
    const onUpdateOpen = vi.fn()
    const wrapper = mount(
      {
        setup() {
          return () => (
            <EnFilePreview
              ref={previewRef}
              loading={false}
              onUpdate:open={onUpdateOpen}
            />
          )
        },
      },
      { attachTo: document.body }
    )

    previewRef.value.open({ url: '/files/photo.png', name: 'photo.png' })
    await nextTick()
    const img = document.body.querySelector('.en-file-preview__image img')
    expect(img).not.toBeNull()
    expect(img?.getAttribute('src')).toBe('/files/photo.png')

    previewRef.value.open({ url: '/files/archive.zip', name: 'archive.zip' })
    await nextTick()
    expect(document.body.querySelector('.en-file-preview__fallback')).not.toBeNull()
    expect(document.body.textContent).toContain('暂不支持预览该文件类型')

    const closeBtn = document.body.querySelector('.en-file-preview__icon-btn') as HTMLElement
    closeBtn.click()
    await nextTick()
    expect(onUpdateOpen).toHaveBeenCalledWith(false)
    wrapper.unmount()
  })

  it('links EnUploader defaultPreview for non-image files', async () => {
    const defaultPreview = vi.fn()
    const wrapper = mount({
      setup() {
        return () => (
          <EnProvider
            config={{
              uploader: {
                defaultPreview,
              },
            }}
          >
            <EnUploader
              modelValue={{
                name: '通知.pdf',
                url: '/files/notice.pdf',
                path: 'uploads/notice.pdf',
              }}
              maxNum={1}
            />
          </EnProvider>
        )
      },
    })

    await nextTick()
    const uploaderComp = wrapper.findComponent({ name: 'VarUploader' })
    expect(uploaderComp.props('preventDefaultPreview')).toBe(true)
    uploaderComp.vm.$emit('preview', {
      name: '通知.pdf',
      url: '/files/notice.pdf',
      path: 'uploads/notice.pdf',
    })
    await nextTick()

    expect(defaultPreview).toHaveBeenCalledTimes(1)
    expect(defaultPreview.mock.calls[0][0].name).toBe('通知.pdf')
  })
})

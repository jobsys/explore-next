import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { nextTick, ref } from 'vue'
import axios from 'axios'
import { EnUploader } from '../src/uploader'
import { EnProvider } from '../src/provider'

describe('EnUploader', () => {
  it('normalizes single and multi file initial modelValue and respects EnProvider config', async () => {
    const singleModel = ref<any>({
      url: 'https://example.com/a.png',
      path: '/uploads/a.png',
      name: 'a.png',
    })

    const wrapper = mount({
      setup() {
        return () => (
          <EnProvider config={{ uploader: { disk: 'oss', uploadText: '上传附件', maxNum: 2 } }}>
            <EnUploader
              modelValue={singleModel.value}
              onUpdate:modelValue={(v: any) => (singleModel.value = v)}
              type="text"
              maxNum={1}
            />
            <EnUploader class="text-trigger" type="text" />
          </EnProvider>
        )
      },
    })

    await nextTick()
    expect(wrapper.find('.text-trigger').text()).toContain('上传附件')
    expect(singleModel.value._type).toBe('file')
    expect(singleModel.value._disk).toBe('oss')
    expect(singleModel.value.path).toBe('/uploads/a.png')
  })

  it('returns array in multi-file mode (maxNum > 1)', async () => {
    const multiModel = ref<any[]>([
      { url: 'https://example.com/1.png', path: '/1.png', name: '1.png' },
      { url: 'https://example.com/2.png', path: '/2.png', name: '2.png' },
    ])

    mount(EnUploader, {
      props: {
        maxNum: 3,
        modelValue: multiModel.value,
        'onUpdate:modelValue': (v: any) => {
          multiModel.value = v
        },
      },
    })

    await nextTick()
    expect(Array.isArray(multiModel.value)).toBe(true)
    expect(multiModel.value).toHaveLength(2)
    expect(multiModel.value[0]._type).toBe('file')
    expect(multiModel.value[0]).not.toHaveProperty('id')
  })

  it('does not leak VarUploader internal numeric id when upload response omits id, and preserves external id when provided', async () => {
    let responsePayload: any = {
      status: 'SUCCESS',
      result: {
        name: 'proof.jpg',
        path: 'image/jpeg/proof.jpg',
        url: 'https://example.com/proof.jpg',
      },
    }

    const postSpy = vi.spyOn(axios, 'post').mockImplementation(async () => responsePayload)
    const model = ref<any[]>([])

    const wrapper = mount(EnUploader, {
      props: {
        action: '/api/upload',
        maxNum: 5,
        modelValue: model.value,
        'onUpdate:modelValue': (v: any) => {
          model.value = v
        },
      },
    })

    const uploaderComp = wrapper.findComponent({ name: 'VarUploader' })
    const fileWithoutId: any = { id: 0, name: 'proof.jpg', file: new File(['x'], 'proof.jpg'), state: 'loading' }
    await uploaderComp.vm.$emit('update:modelValue', [fileWithoutId])
    await uploaderComp.vm.$emit('afterRead', fileWithoutId)
    await flushPromises()

    expect(model.value).toHaveLength(1)
    expect(model.value[0]).not.toHaveProperty('id')
    expect(model.value[0].path).toBe('image/jpeg/proof.jpg')

    responsePayload = {
      status: 'SUCCESS',
      result: {
        id: 'hash_abc123',
        name: 'doc.pdf',
        path: 'file/pdf/doc.pdf',
        url: 'https://example.com/doc.pdf',
      },
    }
    const fileWithId: any = { id: 1, name: 'doc.pdf', file: new File(['y'], 'doc.pdf'), state: 'loading' }
    await uploaderComp.vm.$emit('update:modelValue', [fileWithoutId, fileWithId])
    await uploaderComp.vm.$emit('afterRead', fileWithId)
    await flushPromises()

    expect(model.value).toHaveLength(2)
    expect(model.value[1].id).toBe('hash_abc123')

    postSpy.mockRestore()
    wrapper.unmount()
  })
})

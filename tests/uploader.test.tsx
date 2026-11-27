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

  it('removes files when clicking .var-uploader__file-close in both multi-file and single-file modes', async () => {
    const multiModel = ref<any[]>([
      { url: 'https://example.com/1.png', path: '/1.png', name: '1.png' },
      { url: 'https://example.com/2.png', path: '/2.png', name: '2.png' },
    ])

    const multiWrapper = mount({
      setup() {
        return () => (
          <EnUploader
            maxNum={3}
            modelValue={multiModel.value}
            onUpdate:modelValue={(v: any) => {
              multiModel.value = v
            }}
          />
        )
      },
    })

    await nextTick()
    expect(multiWrapper.findAll('.var-uploader__file')).toHaveLength(2)

    await multiWrapper.findAll('.var-uploader__file-close')[0].trigger('click')
    await flushPromises()
    await nextTick()

    expect(multiWrapper.findAll('.var-uploader__file')).toHaveLength(1)
    expect(multiModel.value).toHaveLength(1)
    expect(multiModel.value[0].path).toBe('/2.png')
    multiWrapper.unmount()

    const singleModel = ref<any>({
      url: 'https://example.com/single.png',
      path: '/single.png',
      name: 'single.png',
    })

    const singleWrapper = mount({
      setup() {
        return () => (
          <EnUploader
            maxNum={1}
            modelValue={singleModel.value}
            onUpdate:modelValue={(v: any) => {
              singleModel.value = v
            }}
          />
        )
      },
    })

    await nextTick()
    expect(singleWrapper.findAll('.var-uploader__file')).toHaveLength(1)

    await singleWrapper.find('.var-uploader__file-close').trigger('click')
    await flushPromises()
    await nextTick()

    expect(singleWrapper.findAll('.var-uploader__file')).toHaveLength(0)
    expect(singleModel.value.path).toBe('')
    expect(singleModel.value.url).toBe('')
    singleWrapper.unmount()
  })

  it('excludes loading files from modelValue and preserves in-flight uploads during concurrent uploads', async () => {
    const resolvers: Array<(value: any) => void> = []
    const postSpy = vi.spyOn(axios, 'post').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolvers.push(resolve)
        })
    )

    const model = ref<any[]>([])
    const wrapper = mount({
      setup() {
        return () => (
          <EnUploader
            action="/api/upload"
            maxNum={5}
            modelValue={model.value}
            onUpdate:modelValue={(v: any) => {
              model.value = v
            }}
          />
        )
      },
    })

    const uploaderComp = wrapper.findComponent({ name: 'VarUploader' })
    const file1: any = { id: 10, name: 'first.jpg', file: new File(['1'], 'first.jpg'), state: 'loading' }
    const file2: any = { id: 11, name: 'second.jpg', file: new File(['2'], 'second.jpg'), state: 'loading' }

    await uploaderComp.vm.$emit('update:modelValue', [file1, file2])
    uploaderComp.vm.$emit('afterRead', file1)
    uploaderComp.vm.$emit('afterRead', file2)
    await nextTick()

    expect(model.value).toHaveLength(0)

    resolvers[0]({
      status: 'SUCCESS',
      result: { name: 'first.jpg', path: '/first.jpg', url: 'https://example.com/first.jpg' },
    })
    await flushPromises()
    await nextTick()

    expect(model.value).toHaveLength(1)
    expect(model.value[0].path).toBe('/first.jpg')
    expect(wrapper.findAll('.var-uploader__file')).toHaveLength(2)

    resolvers[1]({
      status: 'SUCCESS',
      result: { name: 'second.jpg', path: '/second.jpg', url: 'https://example.com/second.jpg' },
    })
    await flushPromises()
    await nextTick()

    expect(model.value).toHaveLength(2)
    expect(model.value.map((f) => f.path)).toEqual(['/first.jpg', '/second.jpg'])

    postSpy.mockRestore()
    wrapper.unmount()
  })

  it('uses EnProvider config.network.client during upload instead of global axios', async () => {
    const axiosSpy = vi.spyOn(axios, 'post')
    const customPost = vi.fn().mockResolvedValue({
      status: 'SUCCESS',
      result: { name: 'custom.jpg', path: '/custom.jpg', url: 'https://example.com/custom.jpg' },
    })
    const model = ref<any[]>([])

    const wrapper = mount({
      setup() {
        return () => (
          <EnProvider config={{ network: { client: { post: customPost } as any } }}>
            <EnUploader
              action="/api/upload"
              maxNum={3}
              modelValue={model.value}
              onUpdate:modelValue={(v: any) => {
                model.value = v
              }}
            />
          </EnProvider>
        )
      },
    })

    const uploaderComp = wrapper.findComponent({ name: 'VarUploader' })
    const fileItem: any = { id: 20, name: 'custom.jpg', file: new File(['c'], 'custom.jpg'), state: 'loading' }
    await uploaderComp.vm.$emit('update:modelValue', [fileItem])
    await uploaderComp.vm.$emit('afterRead', fileItem)
    await flushPromises()

    expect(customPost).toHaveBeenCalledTimes(1)
    expect(axiosSpy).not.toHaveBeenCalled()
    expect(model.value).toHaveLength(1)
    expect(model.value[0].path).toBe('/custom.jpg')

    axiosSpy.mockRestore()
    wrapper.unmount()
  })

  it('aborts in-flight upload when removing a loading file and does not re-add it', async () => {
    let capturedSignal: AbortSignal | undefined
    let resolveUpload: ((val: any) => void) | undefined
    const postSpy = vi.spyOn(axios, 'post').mockImplementation((_url, _data, config) => {
      capturedSignal = config?.signal as AbortSignal | undefined
      return new Promise((resolve) => {
        resolveUpload = resolve
      })
    })

    const model = ref<any[]>([])
    const wrapper = mount({
      setup() {
        return () => (
          <EnUploader
            action="/api/upload"
            maxNum={3}
            modelValue={model.value}
            onUpdate:modelValue={(v: any) => {
              model.value = v
            }}
          />
        )
      },
    })

    const uploaderComp = wrapper.findComponent({ name: 'VarUploader' })
    const loadingFile: any = { id: 30, name: 'pending.jpg', file: new File(['p'], 'pending.jpg'), state: 'loading' }
    await uploaderComp.vm.$emit('update:modelValue', [loadingFile])
    uploaderComp.vm.$emit('afterRead', loadingFile)
    await nextTick()

    expect(capturedSignal?.aborted).toBe(false)
    expect(wrapper.findAll('.var-uploader__file')).toHaveLength(1)

    await wrapper.find('.var-uploader__file-close').trigger('click')
    await flushPromises()
    await nextTick()

    expect(capturedSignal?.aborted).toBe(true)
    expect(wrapper.findAll('.var-uploader__file')).toHaveLength(0)
    expect(model.value).toHaveLength(0)

    resolveUpload?.({
      status: 'SUCCESS',
      result: { name: 'pending.jpg', path: '/pending.jpg', url: 'https://example.com/pending.jpg' },
    })
    await flushPromises()
    await nextTick()

    expect(model.value).toHaveLength(0)

    postSpy.mockRestore()
    wrapper.unmount()
  })
})

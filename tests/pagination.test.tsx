import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { EnProvider } from '../src/provider'
import { EnPagination } from '../src/pagination'
import { EnSearch } from '../src/search'

describe('EnPagination', () => {
  it('loads data in singlePage mode and switches pages via VarPagination', async () => {
    const request = vi.fn().mockImplementation(async (params) => ({
      items: Array.from({ length: params.page_size }, (_, i) => ({
        id: (params.page - 1) * params.page_size + i + 1,
        name: `Item ${(params.page - 1) * params.page_size + i + 1}`,
      })),
      totalSize: 20,
      currentPage: params.page,
    }))

    const wrapper = mount(EnPagination, {
      props: {
        request,
        singlePage: true,
        pageSize: 5,
      },
      slots: {
        renderItem: ({ item }: any) => <div class="row-item">{item.name}</div>,
      },
    })

    await flushPromises()
    expect(request).toHaveBeenCalledWith({ page: 1, page_size: 5 })
    expect(wrapper.findAll('.row-item').length).toBe(5)
    expect(wrapper.find('.var-pagination').exists()).toBe(true)

    const pagerItems = wrapper.findAll('.var-pagination__item')
    expect(pagerItems.length).toBeGreaterThanOrEqual(2)
    await pagerItems[pagerItems.length - 1].trigger('click')
    await flushPromises()

    expect(request).toHaveBeenCalledWith({ page: 2, page_size: 5 })
    expect(wrapper.text()).toContain('Item 6')
  })

  it('renders empty state via VarResult when totalSize is 0', async () => {
    const request = vi.fn().mockResolvedValue({
      items: [],
      totalSize: 0,
      currentPage: 1,
    })

    const wrapper = mount(EnPagination, {
      props: {
        request,
        singlePage: true,
        emptyText: '没有找到记录',
      },
    })

    await flushPromises()
    expect(wrapper.find('.var-result').exists()).toBe(true)
    expect(wrapper.text()).toContain('没有找到记录')
  })

  it('integrates with EnSearch and resets to page 1 on search', async () => {
    const request = vi.fn().mockImplementation(async (params) => ({
      items: [{ id: 1, name: 'Result' }],
      totalSize: 1,
      currentPage: params.page,
    }))

    const wrapper = mount(EnPagination, {
      props: {
        request,
        singlePage: true,
        searchFixed: false,
        search: {
          filterableColumns: [
            { key: 'name', title: '姓名', type: 'input', defaultValue: '张三' },
          ],
        },
      },
      slots: {
        renderItem: ({ item }: any) => <div class="row-item">{item.name}</div>,
      },
    })

    await flushPromises()
    const searchComp = wrapper.findComponent(EnSearch)
    ;(searchComp.vm as any).search()
    await flushPromises()

    expect(request).toHaveBeenCalled()
    const lastCall = request.mock.calls[request.mock.calls.length - 1][0]
    expect(lastCall.page).toBe(1)
    expect(lastCall.newbieQuery.name.value).toBe('张三')
  })

  it('respects EnProvider pagination config and allows instance override', async () => {
    const request = vi.fn().mockResolvedValue({
      rows: [{ id: 1, title: 'Custom' }],
      total: 1,
      p: 1,
    })

    const wrapper = mount({
      setup() {
        return () => (
          <EnProvider
            config={{
              pagination: {
                requestKeys: { currentPage: 'p', pageSize: 'limit' },
                pageSize: 8,
                afterFetched: (res: any) => ({
                  items: res.rows,
                  totalSize: res.total,
                  currentPage: res.p,
                }),
              },
            }}
          >
            <EnPagination request={request} singlePage={true}>
              {{
                renderItem: ({ item }: any) => <div class="custom-item">{item.title}</div>,
              }}
            </EnPagination>
          </EnProvider>
        )
      },
    })

    await flushPromises()
    expect(request).toHaveBeenCalledWith({ p: 1, limit: 8 })
    expect(wrapper.text()).toContain('Custom')
  })

  it('handles request errors gracefully and resets loading state', async () => {
    const request = vi.fn().mockRejectedValue(new Error('Network error'))
    const wrapper = mount(EnPagination, {
      props: {
        request,
        singlePage: true,
      },
    })

    await flushPromises()
    await nextTick()
    const vm = wrapper.vm as any
    expect(vm.pagination.error).toBe(true)
    expect(vm.pagination.loading).toBe(false)
  })

  it('does not trigger VarList loading or duplicate request during pull-to-refresh', async () => {
    let resolveRefresh!: (value: any) => void
    const request = vi
      .fn()
      .mockResolvedValueOnce({
        items: [{ id: 1, name: 'Old Item' }],
        totalSize: 1,
        currentPage: 1,
      })
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveRefresh = resolve
          })
      )

    const wrapper = mount(EnPagination, {
      props: {
        request,
      },
      slots: {
        renderItem: ({ item }: any) => <div class="row-item">{item.name}</div>,
      },
    })

    const vm = wrapper.vm as any
    const varList = wrapper.findComponent({ name: 'VarList' })
    expect(varList.exists()).toBe(true)

    // 模拟 VarList 真实加载流程：先 emit update:loading(true)，再 emit load
    varList.vm.$emit('update:loading', true)
    varList.vm.$emit('load')
    await flushPromises()
    await nextTick()
    expect(request).toHaveBeenCalledTimes(1)
    expect(vm.pagination.loading).toBe(false)
    expect(vm.pagination.finished).toBe(true)

    const pullRefresh = wrapper.findComponent({ name: 'VarPullRefresh' })
    pullRefresh.vm.$emit('update:modelValue', true)
    pullRefresh.vm.$emit('refresh')
    await nextTick()

    expect(vm.pagination.loading).toBe(false)
    expect(wrapper.find('.var-list__loading').exists()).toBe(false)

    // 即使 VarList 在下拉刷新期间尝试触发 loading 和 load，也应被拦截
    varList.vm.$emit('update:loading', true)
    varList.vm.$emit('load')
    await nextTick()

    expect(vm.pagination.loading).toBe(false)
    expect(wrapper.find('.var-list__loading').exists()).toBe(false)
    expect(request).toHaveBeenCalledTimes(2)

    resolveRefresh({
      items: [
        { id: 1, name: 'New Item 1' },
        { id: 2, name: 'New Item 2' },
      ],
      totalSize: 2,
      currentPage: 1,
    })
    await flushPromises()
    await nextTick()

    expect(vm.pagination.loading).toBe(false)
    expect(vm.items()).toHaveLength(2)
  })
})

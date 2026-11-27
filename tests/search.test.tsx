import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { EnProvider } from '../src/provider'
import { EnSearch } from '../src/search'
import {
  formatSearchOutput,
  getConditionsForType,
  normalizeConditionValue,
} from '../src/search/utils'

describe('EnSearch', () => {
  it('outputs newbie, compact, and flat protocols and supports EnProvider overrides', async () => {
    const onSearchCompact = vi.fn()
    const wrapper = mount({
      setup() {
        return () => (
          <EnProvider
            config={{
              search: {
                outputMode: 'compact',
                valueFormatter: {
                  date: (v: string) => `${v} 00:00:00`,
                },
              },
            }}
          >
            <EnSearch
              filterableColumns={[
                { key: 'name', title: '姓名', type: 'input', defaultValue: '张三' },
                { key: 'created_at', title: '日期', type: 'date', defaultValue: '2026-05-01' },
              ]}
              onSearch={onSearchCompact}
            />
          </EnProvider>
        )
      },
    })

    const searchComp = wrapper.findComponent(EnSearch)
    ;(searchComp.vm as any).search()
    await nextTick()

    expect(onSearchCompact).toHaveBeenCalledTimes(1)
    const compactPayload = onSearchCompact.mock.calls[0][0]
    expect(compactPayload._q).toEqual({
      name: { c: 'equal', t: 'input', v: '张三' },
      created_at: { c: 'equal', t: 'date', v: '2026-05-01 00:00:00' },
    })
    expect(compactPayload.newbieSort).toEqual({})

    const flatPayload = formatSearchOutput(
      {
        name: { condition: 'equal', type: 'input', value: '李四' },
      },
      { created_at: 'desc' },
      'flat'
    )
    expect(flatPayload).toEqual({
      name: '李四',
      newbieSort: { created_at: 'desc' },
    })
  })

  it('normalizes condition values across types and clears values on null/notNull', () => {
    expect(getConditionsForType('cascade').map((c) => c.value)).toEqual([
      'equal',
      'notEqual',
      'include',
      'null',
    ])

    const form: any = {
      score: { condition: 'between', type: 'number', value: [90, 60] },
      role: { condition: 'include', type: 'select', value: ['admin', null, 'student'] },
      dept: { condition: 'include', type: 'cascade', value: ['cs', 'se'] },
      created_at: { condition: 'between', type: 'date', value: ['2026-05-10', '2026-05-01'] },
    }

    normalizeConditionValue({ key: 'score', title: '成绩', type: 'number' }, form)
    expect(form.score.value).toEqual([60, 90])

    normalizeConditionValue({ key: 'role', title: '角色', type: 'select' }, form)
    expect(form.role.value).toEqual(['admin', 'student'])

    form.role.condition = 'equal'
    normalizeConditionValue({ key: 'role', title: '角色', type: 'select' }, form)
    expect(form.role.value).toEqual(['admin'])

    form.role.condition = 'null'
    normalizeConditionValue({ key: 'role', title: '角色', type: 'select' }, form)
    expect(form.role.value).toEqual([])

    form.dept.condition = 'null'
    normalizeConditionValue({ key: 'dept', title: '院系', type: 'cascade' }, form)
    expect(form.dept.value).toEqual([])

    normalizeConditionValue({ key: 'created_at', title: '日期', type: 'date' }, form)
    expect(form.created_at.value).toEqual(['2026-05-01', '2026-05-10'])
  })

  it('supports statusFilter segmented bar and deduplicates countRequest on status switch', async () => {
    const countRequest = vi.fn().mockResolvedValue({
      total: 10,
      pending: 4,
      approved: 6,
    })
    const onSearch = vi.fn()

    const wrapper = mount(EnSearch, {
      props: {
        filterableColumns: [
          { key: 'name', title: '姓名', type: 'input', defaultValue: '王五' },
        ],
        statusFilter: {
          key: 'audit_status',
          options: [
            { label: '全部', value: '' },
            { label: '待审核', value: 'pending' },
            { label: '已通过', value: 'approved' },
          ],
          countRequest,
        },
        onSearch,
      },
    })

    await flushPromises()
    expect(countRequest).toHaveBeenCalledTimes(1)
    expect(wrapper.findAll('.en-search__status-pill').length).toBe(3)
    expect(wrapper.text()).toContain('待审核4')

    // Click '待审核'
    await wrapper.findAll('.en-search__status-pill')[1].trigger('click')
    await flushPromises()

    expect(onSearch).toHaveBeenCalledTimes(1)
    expect(onSearch.mock.calls[0][0].newbieQuery.audit_status).toEqual({
      condition: 'equal',
      type: 'select',
      value: 'pending',
    })
    // Status itself is excluded from signature, so countRequest is NOT called again
    expect(countRequest).toHaveBeenCalledTimes(1)
  })

  it('outputs newbieSort and removes active chip on close', async () => {
    const onSearch = vi.fn()
    const wrapper = mount(EnSearch, {
      props: {
        filterableColumns: [
          { key: 'name', title: '姓名', type: 'input', defaultValue: '测试' },
        ],
        sortableColumns: [
          { key: 'created_at', title: '创建时间', direction: 'desc' },
        ],
        onSearch,
      },
    })

    await nextTick()
    expect(wrapper.findAll('.var-chip').length).toBe(2)

    // Close first chip (name)
    await wrapper.find('.var-chip--close').trigger('click')
    await nextTick()

    expect(onSearch).toHaveBeenCalledTimes(1)
    const payload = onSearch.mock.calls[0][0]
    expect(payload.newbieQuery.name).toBeUndefined()
    expect(payload.newbieSort).toEqual({ created_at: 'desc' })
  })

  it('persists and restores search snapshot', async () => {
    const persistKey = `test_search_${Date.now()}`
    const wrapper1 = mount(EnSearch, {
      props: {
        persistence: persistKey,
        filterableColumns: [
          { key: 'keyword', title: '关键词', type: 'input' },
        ],
      },
    })

    ;(wrapper1.vm as any).setQueryForm({ keyword: '人工智能' })
    ;(wrapper1.vm as any).search()
    await nextTick()
    wrapper1.unmount()

    const onSearchRestored = vi.fn()
    const wrapper2 = mount(EnSearch, {
      props: {
        persistence: persistKey,
        filterableColumns: [
          { key: 'keyword', title: '关键词', type: 'input' },
        ],
        onSearch: onSearchRestored,
      },
    })

    await nextTick()
    expect(onSearchRestored).toHaveBeenCalledTimes(1)
    expect(onSearchRestored.mock.calls[0][0].persistence).toBe(true)
    expect(onSearchRestored.mock.calls[0][0].newbieQuery.keyword.value).toBe('人工智能')
    wrapper2.unmount()
  })
})

<script setup lang="ts">
import { ref } from 'vue'
import { getBrowserTheme, watchTheme } from '@varlet/cli/client'
import EnSearch from '../EnSearch'
import EnProvider from '../../provider/EnProvider'
import EnThemeProvider from '../../provider/EnThemeProvider'
import type { ThemePreset, ThemeScheme } from '../../provider/theme'
import type { SearchItemConfig, SortColumnConfig, StatusFilterConfig } from '../types'

const preset = ref<ThemePreset>('md3')
const scheme = ref<ThemeScheme>('light')

const syncTheme = (theme: string) => {
  preset.value = theme.startsWith('soft') ? 'soft' : theme.startsWith('md3') ? 'md3' : 'md2'
  scheme.value = theme.toLowerCase().includes('dark') ? 'dark' : 'light'
}
syncTheme(getBrowserTheme())
watchTheme((theme) => syncTheme(theme))

const lastPayload = ref<Record<string, any>>({})

const statusFilter: StatusFilterConfig = {
  key: 'audit_status',
  options: [
    { label: '全部', value: '', count: 24 },
    { label: '待审核', value: 'pending', count: 8 },
    { label: '已通过', value: 'approved', count: 14 },
    { label: '已驳回', value: 'rejected', count: 2 },
  ],
}

const columns: SearchItemConfig[] = [
  { key: 'name', title: '姓名', type: 'input' },
  {
    key: 'role',
    title: '角色',
    type: 'select',
    options: [
      { label: '学生', value: 'student' },
      { label: '教师', value: 'teacher' },
      { label: '管理员', value: 'admin' },
    ],
  },
  { key: 'score', title: '成绩', type: 'number', defaultCondition: 'between' },
  { key: 'created_at', title: '创建日期', type: 'date' },
  {
    key: 'dept',
    title: '院系专业',
    type: 'cascade',
    options: [
      {
        label: '信息学院',
        value: 'cs',
        children: [
          { label: '软件工程', value: 'se' },
          { label: '人工智能', value: 'ai' },
        ],
      },
    ],
  },
  { key: 'active', title: '是否启用', type: 'switch' },
]

const sortableColumns: SortColumnConfig[] = [
  { key: 'created_at', title: '创建时间', direction: 'desc' },
  { key: 'score', title: '成绩', direction: 'asc' },
]

const onSearch = (payload: Record<string, any>) => {
  lastPayload.value = payload
}
</script>

<template>
  <en-theme-provider :preset="preset" :scheme="scheme">
    <en-provider>
      <div style="display: flex; flex-direction: column; gap: 12px">
        <en-search
          :filterable-columns="columns"
          :sortable-columns="sortableColumns"
          :status-filter="statusFilter"
          @search="onSearch"
        />
        <pre
          style="
            margin: 0 12px;
            padding: 12px;
            border-radius: 12px;
            font-size: 12px;
            overflow-x: auto;
            background: var(
              --en-surface-muted,
              var(--color-surface-container, rgba(128, 128, 128, 0.08))
            );
            color: var(--en-text, var(--color-text, rgba(0, 0, 0, 0.85)));
          "
        >{{ JSON.stringify(lastPayload, null, 2) }}</pre>
      </div>
    </en-provider>
  </en-theme-provider>
</template>

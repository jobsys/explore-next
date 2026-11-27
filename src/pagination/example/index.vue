<script setup lang="ts">
import { ref } from 'vue'
import { getBrowserTheme, watchTheme } from '@varlet/cli/client'
import EnPagination from '../EnPagination'
import EnProvider from '../../provider/EnProvider'
import EnThemeProvider from '../../provider/EnThemeProvider'
import type { ThemePreset, ThemeScheme } from '../../provider/theme'

const preset = ref<ThemePreset>('md3')
const scheme = ref<ThemeScheme>('light')

const syncTheme = (theme: string) => {
  preset.value = theme.startsWith('soft') ? 'soft' : theme.startsWith('md3') ? 'md3' : 'md2'
  scheme.value = theme.toLowerCase().includes('dark') ? 'dark' : 'light'
}
syncTheme(getBrowserTheme())
watchTheme((theme) => syncTheme(theme))

const singlePage = ref(false)

const mockRequest = async (params: Record<string, any>) => {
  const page = Number(params.page || 1)
  const pageSize = Number(params.page_size || 6)
  const total = 18
  const start = (page - 1) * pageSize
  const items = Array.from({ length: Math.min(pageSize, Math.max(0, total - start)) }, (_, i) => ({
    id: start + i + 1,
    title: `学生记录 #${start + i + 1}`,
    desc: `第 ${page} 页 · ${params.newbieQuery ? '已筛选' : '默认列表'}`,
  }))

  return {
    items,
    totalSize: total,
    currentPage: page,
  }
}

const searchConfig = {
  filterableColumns: [
    { key: 'name', title: '姓名', type: 'input' },
    {
      key: 'grade',
      title: '年级',
      type: 'select',
      options: ['2024级', '2025级', '2026级'],
    },
  ],
}
</script>

<template>
  <en-theme-provider :preset="preset" :scheme="scheme">
    <en-provider>
      <div style="padding-bottom: 24px">
        <div style="padding: 8px 12px; display: flex; gap: 8px">
          <var-button
            size="small"
            :elevation="false"
            :type="!singlePage ? 'primary' : 'default'"
            @click="singlePage = false"
          >
            无限滚动
          </var-button>
          <var-button
            size="small"
            :elevation="false"
            :type="singlePage ? 'primary' : 'default'"
            @click="singlePage = true"
          >
            单页分页条
          </var-button>
        </div>

        <en-pagination
          :key="String(singlePage)"
          :request="mockRequest"
          :search="searchConfig"
          :page-size="6"
          :single-page="singlePage"
          :search-fixed="false"
        >
          <template #renderItem="{ item }">
            <div
              style="
                margin: 8px 12px;
                padding: 14px;
                border-radius: 12px;
                background: var(
                  --en-surface-muted,
                  var(--color-surface-container, rgba(128, 128, 128, 0.08))
                );
              "
            >
              <div style="font-weight: 500; font-size: 14px">{{ item.title }}</div>
              <div style="font-size: 12px; opacity: 0.7; margin-top: 4px">{{ item.desc }}</div>
            </div>
          </template>
        </en-pagination>
      </div>
    </en-provider>
  </en-theme-provider>
</template>

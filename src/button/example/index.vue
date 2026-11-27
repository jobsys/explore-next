<script setup lang="ts">
import { reactive, ref } from 'vue'
import { getBrowserTheme, watchTheme } from '@varlet/cli/client'
import EnButton from '../EnButton'
import EnProvider from '../../provider/EnProvider'
import EnThemeProvider from '../../provider/EnThemeProvider'
import type { ThemePreset, ThemeScheme } from '../../provider/theme'

const fetcher = reactive({ loading: false })
const preset = ref<ThemePreset>('md3')
const scheme = ref<ThemeScheme>('light')

const syncTheme = (theme: string) => {
  preset.value = theme.startsWith('soft') ? 'soft' : theme.startsWith('md3') ? 'md3' : 'md2'
  scheme.value = theme.toLowerCase().includes('dark') ? 'dark' : 'light'
}
syncTheme(getBrowserTheme())
watchTheme((theme) => syncTheme(theme))

const cyclePreset = () => {
  preset.value = preset.value === 'md3' ? 'md2' : preset.value === 'md2' ? 'soft' : 'md3'
}

const handleAsync = () => {
  fetcher.loading = true
  setTimeout(() => {
    fetcher.loading = false
  }, 1200)
}
</script>

<template>
  <en-theme-provider :preset="preset" :scheme="scheme">
    <div style="padding: 16px; display: flex; flex-direction: column; gap: 12px">
      <en-button type="primary" text="Primary 主要按钮" />
      <en-button type="success" text="Success 成功按钮" />
      <en-button type="warning" text="Warning 警告按钮" />
      <en-button type="danger" text="Danger 危险按钮" />
      <en-button type="primary" :fetcher="fetcher" @click="handleAsync">
        点击触发异步 Loading
      </en-button>

      <en-provider :config="{ button: { type: 'info', size: 'large', buttonProps: { outline: true } } }">
        <en-button text="EnProvider 全局覆写为大号轮廓 Info" />
      </en-provider>

      <div style="display: flex; gap: 8px">
        <en-button
          :block="false"
          size="small"
          @click="cyclePreset"
        >
          切换设计 ({{ preset.toUpperCase() }})
        </en-button>
        <en-button
          :block="false"
          size="small"
          @click="scheme = scheme === 'light' ? 'dark' : 'light'"
        >
          切换明暗 ({{ scheme }})
        </en-button>
      </div>
    </div>
  </en-theme-provider>
</template>

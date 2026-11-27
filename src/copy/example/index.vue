<script setup lang="ts">
import { ref } from 'vue'
import { getBrowserTheme, watchTheme } from '@varlet/cli/client'
import EnCopy from '../EnCopy'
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
</script>

<template>
  <en-theme-provider :preset="preset" :scheme="scheme">
    <en-provider>
      <div style="padding: 16px; display: flex; flex-direction: column; gap: 12px">
        <div
          style="
            padding: 14px;
            border-radius: 12px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: var(
              --en-surface-muted,
              var(--color-surface-container, rgba(128, 128, 128, 0.08))
            );
          "
        >
          <span style="font-size: 13px; opacity: 0.7">学号</span>
          <en-copy text="20261108001" />
        </div>

        <div
          style="
            padding: 14px;
            border-radius: 12px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: var(
              --en-surface-muted,
              var(--color-surface-container, rgba(128, 128, 128, 0.08))
            );
          "
        >
          <span style="font-size: 13px; opacity: 0.7">审批单号</span>
          <en-copy text="SP-20261126-9527">
            <span style="font-weight: 600">SP-20261126-9527</span>
          </en-copy>
        </div>
      </div>
    </en-provider>
  </en-theme-provider>
</template>

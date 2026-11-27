<script setup lang="ts">
import { ref } from 'vue'
import { getBrowserTheme, watchTheme } from '@varlet/cli/client'
import EnProvider from '../EnProvider'
import EnThemeProvider from '../EnThemeProvider'
import EnButton from '../../button/EnButton'
import type { ThemePreset, ThemeScheme } from '../theme'

const scheme = ref<ThemeScheme>('light')
const preset = ref<ThemePreset>('md3')
const primary = ref('#1ea69a')
const outlineGlobal = ref(true)

const syncTheme = (theme: string) => {
  preset.value = theme.startsWith('soft') ? 'soft' : theme.startsWith('md3') ? 'md3' : 'md2'
  scheme.value = theme.toLowerCase().includes('dark') ? 'dark' : 'light'
}
syncTheme(getBrowserTheme())
watchTheme((theme) => syncTheme(theme))

const cyclePreset = () => {
  preset.value = preset.value === 'md3' ? 'md2' : preset.value === 'md2' ? 'soft' : 'md3'
}
</script>

<template>
  <en-theme-provider :preset="preset" :scheme="scheme" :color-primary="primary">
    <en-provider
      :config="{ button: { type: 'primary', buttonProps: { outline: outlineGlobal } } }"
    >
      <div style="padding: 16px; display: flex; flex-direction: column; gap: 12px">
        <en-button text="受 EnProvider 全局配置控制" />
        <en-button
          :button-props="{ outline: false }"
          type="success"
          text="实例 Props 覆盖全局"
        />
        <div class="rounded-xl p-3 flex flex-col gap-2 bg-surface-container">
          <div class="text-xs text-on-surface-variant">Tailwind v4 + @varlet/preset-tailwindcss</div>
          <div class="bg-primary text-on-primary text-sm rounded-lg px-3 py-2">
            bg-primary / text-on-primary
          </div>
          <div class="bg-primary-container text-on-primary-container text-sm rounded-lg px-3 py-2">
            bg-primary-container / text-on-primary-container
          </div>
          <div class="bg-hsl-primary/20 text-primary text-xs rounded-lg px-3 py-2">
            bg-hsl-primary/20 透明度联动
          </div>
        </div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap">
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
          <en-button
            :block="false"
            size="small"
            @click="primary = primary === '#1ea69a' ? '#3f51b5' : '#1ea69a'"
          >
            切换主色
          </en-button>
          <en-button :block="false" size="small" @click="outlineGlobal = !outlineGlobal">
            全局轮廓: {{ outlineGlobal }}
          </en-button>
        </div>
      </div>
    </en-provider>
  </en-theme-provider>
</template>

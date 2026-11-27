<script setup lang="ts">
import { ref } from 'vue'
import { getBrowserTheme, watchTheme } from '@varlet/cli/client'
import EnFilePreview from '../EnFilePreview'
import EnButton from '../../button/EnButton'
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

const previewRef = ref<any>(null)

const openImage = () => {
  previewRef.value?.open({
    name: '校园风光.png',
    url: 'https://varletjs.org/cat.jpg',
  })
}

const openUnsupported = () => {
  previewRef.value?.open({
    name: '归档压缩包.zip',
    url: 'https://example.com/archive.zip',
  })
}
</script>

<template>
  <en-theme-provider :preset="preset" :scheme="scheme">
    <en-provider>
      <div style="padding: 16px; display: flex; flex-direction: column; gap: 12px">
        <en-button type="primary" :button-props="{ elevation: false }" @click="openImage">
          图片兜底预览
        </en-button>

        <en-button type="default" :button-props="{ elevation: false }" @click="openUnsupported">
          不支持格式兜底预览
        </en-button>

        <en-file-preview ref="previewRef" />
      </div>
    </en-provider>
  </en-theme-provider>
</template>

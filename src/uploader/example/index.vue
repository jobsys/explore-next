<script setup lang="ts">
import { ref } from 'vue'
import { getBrowserTheme, watchTheme } from '@varlet/cli/client'
import EnUploader from '../EnUploader'
import EnProvider from '../../provider/EnProvider'
import EnThemeProvider from '../../provider/EnThemeProvider'
import type { ThemePreset, ThemeScheme } from '../../provider/theme'

const singleFile = ref({})
const multiFiles = ref([])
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
    <en-provider :config="{ uploader: { uploadUrl: '/api/mock-upload' } }">
      <div style="padding: 16px; display: flex; flex-direction: column; gap: 16px">
        <div>
          <div style="margin-bottom: 8px; font-size: 14px">图片单选上传</div>
          <en-uploader v-model="singleFile" />
        </div>
        <div>
          <div style="margin-bottom: 8px; font-size: 14px">多文件文字按钮上传 (maxNum=3)</div>
          <en-uploader v-model="multiFiles" type="text" :max-num="3" multiple />
        </div>
      </div>
    </en-provider>
  </en-theme-provider>
</template>

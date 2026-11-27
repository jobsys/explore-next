<script setup lang="ts">
import { ref } from 'vue'
import { getBrowserTheme, watchTheme } from '@varlet/cli/client'
import EnPassword from '../EnPassword'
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

const pwd1 = ref('')
const pwd2 = ref('')
</script>

<template>
  <en-theme-provider :preset="preset" :scheme="scheme">
    <en-provider>
      <div style="padding: 16px; display: flex; flex-direction: column; gap: 18px">
        <div>
          <div style="margin-bottom: 8px; font-size: 13px; opacity: 0.75">
            默认策略（数字 + 小写 + 大写 + 特殊符号）
          </div>
          <en-password v-model="pwd1" />
        </div>

        <div>
          <div style="margin-bottom: 8px; font-size: 13px; opacity: 0.75">
            自定义策略（至少 8 位，需数字与小写字母）
          </div>
          <en-password
            v-model="pwd2"
            :min="8"
            :strength-rules="{ require: ['digit', 'lower'] }"
            placeholder="请输入 8 位以上新密码"
          />
        </div>
      </div>
    </en-provider>
  </en-theme-provider>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { getBrowserTheme, watchTheme } from '@varlet/cli/client'
import EnSignaturePad from '../EnSignaturePad'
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

const padRef = ref<any>(null)
const readonlyPadRef = ref<any>(null)
const signatureUrl = ref('')

const onSave = (dataUrl: string) => {
  signatureUrl.value = dataUrl
}
</script>

<template>
  <en-theme-provider :preset="preset" :scheme="scheme">
    <en-provider>
      <div style="padding: 16px; display: flex; flex-direction: column; gap: 12px">
        <en-button
          type="primary"
          :button-props="{ elevation: false }"
          @click="padRef?.open()"
        >
          打开签名板
        </en-button>

        <en-button
          v-if="signatureUrl"
          type="default"
          :button-props="{ elevation: false }"
          @click="readonlyPadRef?.open()"
        >
          只读预览签名
        </en-button>

        <div
          v-if="signatureUrl"
          style="
            padding: 12px;
            border-radius: 12px;
            background: var(
              --en-surface-muted,
              var(--color-surface-container, rgba(128, 128, 128, 0.08))
            );
          "
        >
          <div style="font-size: 12px; opacity: 0.7; margin-bottom: 8px">签名结果：</div>
          <div style="background: #fafafa; border-radius: 10px; padding: 8px">
            <img
              :src="signatureUrl"
              alt="signature"
              style="display: block; width: 100%; max-height: 160px; object-fit: contain"
            />
          </div>
        </div>

        <en-signature-pad
          ref="padRef"
          title="学生确认签名"
          agreement="我已核对以上信息无误"
          @save="onSave"
        />
        <en-signature-pad
          ref="readonlyPadRef"
          title="签名预览"
          :preset="signatureUrl"
          readonly
        />
      </div>
    </en-provider>
  </en-theme-provider>
</template>

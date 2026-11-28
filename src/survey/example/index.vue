<script setup lang="ts">
import { ref } from 'vue'
import { Snackbar } from '@varlet/ui'
import { getBrowserTheme, watchTheme } from '@varlet/cli/client'
import EnSurvey from '../EnSurvey'
import EnProvider from '../../provider/EnProvider'
import EnThemeProvider from '../../provider/EnThemeProvider'
import type { ThemePreset, ThemeScheme } from '../../provider/theme'
import type { EnFormItemConfig } from '../../form/types'

const preset = ref<ThemePreset>('md3')
const scheme = ref<ThemeScheme>('light')

const syncTheme = (theme: string) => {
  preset.value = theme.startsWith('soft') ? 'soft' : theme.startsWith('md3') ? 'md3' : 'md2'
  scheme.value = theme.toLowerCase().includes('dark') ? 'dark' : 'light'
}
syncTheme(getBrowserTheme())
watchTheme((theme) => syncTheme(theme))

const questions: EnFormItemConfig[] = [
  {
    key: 'name',
    title: '姓名',
    required: true,
    break: '第一章：基本信息',
  },
  {
    key: 'grade',
    title: '年级',
    type: 'radio',
    required: true,
    options: ['大一', '大二', '大三', '大四'],
  },
  {
    key: 'teachingQuality',
    title: '教学质量评价',
    type: 'matrix-scale',
    required: true,
    break: '第二章：课程评价',
    rows: ['备课充分度', '课堂互动性', '作业反馈'],
    level: 5,
  },
  {
    key: 'preferredMethods',
    title: '教学方式偏好',
    type: 'matrix-checkbox',
    rows: ['理论课', '实验课'],
    options: ['案例讲解', '分组讨论', '随堂测验'],
  },
  {
    key: 'suggestion',
    title: '其他建议',
    type: 'textarea',
    break: '第三章：意见建议',
  },
]

const result = ref<Record<string, any> | null>(null)

const onSuccess = (payload: Record<string, any>) => {
  result.value = payload
  Snackbar.success('问卷已提交')
}

const onFinish = () => {
  Snackbar.info('已触发 @finish 事件')
}
</script>

<template>
  <en-theme-provider :preset="preset" :scheme="scheme">
    <en-provider>
      <div style="padding: 12px; display: flex; flex-direction: column; gap: 12px">
        <en-survey
          title="教学质量问卷调查"
          slug="course-quality-2026"
          description="本问卷共分三章，预计耗时 2 分钟，请真实评价您的学习体验。"
          show-intro
          show-question-number
          :questions="questions"
          @success="onSuccess"
          @finish="onFinish"
        />

        <pre
          v-if="result"
          style="
            margin: 0;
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
        >{{ JSON.stringify(result, null, 2) }}</pre>
      </div>
    </en-provider>
  </en-theme-provider>
</template>

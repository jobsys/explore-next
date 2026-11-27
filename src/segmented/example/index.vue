<script setup lang="ts">
import { computed, ref } from 'vue'
import { getBrowserTheme, watchTheme } from '@varlet/cli/client'
import EnSegmented from '../EnSegmented'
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

const basicValue = ref('进行中')
const phase = ref('ongoing')
const counts = ref({ ongoing: 12, upcoming: 0, ended: 4 })
const shapeValue = ref('week')
const disabledValue = ref('all')

const phaseOptions = computed(() => [
  { label: '进行中', value: 'ongoing', badge: counts.value.ongoing },
  { label: '未开始', value: 'upcoming', badge: counts.value.upcoming },
  { label: '已结束', value: 'ended', badge: counts.value.ended },
])

const randomizeCounts = () => {
  counts.value = {
    ongoing: Math.floor(Math.random() * 99) + 1,
    upcoming: Math.floor(Math.random() * 20),
    ended: Math.floor(Math.random() * 50),
  }
}
</script>

<template>
  <en-theme-provider :preset="preset" :scheme="scheme">
    <div style="padding: 16px; display: flex; flex-direction: column; gap: 20px">
      <div>
        <div style="font-size: 13px; margin-bottom: 8px; opacity: 0.72">基础用法</div>
        <en-segmented v-model="basicValue" :options="['进行中', '未开始', '已结束']" />
      </div>

      <div>
        <div style="font-size: 13px; margin-bottom: 8px; opacity: 0.72">带计数徽标 & 通栏自适应</div>
        <en-segmented v-model="phase" block :options="phaseOptions" />
        <div style="margin-top: 10px">
          <en-button :block="false" size="small" @click="randomizeCounts">
            随机更新计数
          </en-button>
        </div>
      </div>

      <div>
        <div style="font-size: 13px; margin-bottom: 8px; opacity: 0.72">圆角矩形 & 尺寸</div>
        <div style="display: flex; flex-direction: column; gap: 10px; align-items: flex-start">
          <en-segmented
            v-model="shapeValue"
            shape="default"
            size="small"
            :options="[
              { label: '本周', value: 'week' },
              { label: '本月', value: 'month' },
              { label: '本学期', value: 'term' },
            ]"
          />
          <en-segmented
            v-model="shapeValue"
            shape="default"
            size="large"
            :options="[
              { label: '本周', value: 'week' },
              { label: '本月', value: 'month' },
              { label: '本学期', value: 'term' },
            ]"
          />
        </div>
      </div>

      <div>
        <div style="font-size: 13px; margin-bottom: 8px; opacity: 0.72">部分禁用 & 全局配置</div>
        <en-provider :config="{ segmented: { ripple: true } }">
          <en-segmented
            v-model="disabledValue"
            :options="[
              { label: '全部', value: 'all' },
              { label: '待审批', value: 'pending' },
              { label: '已归档', value: 'archived', disabled: true },
            ]"
          />
        </en-provider>
      </div>
    </div>
  </en-theme-provider>
</template>

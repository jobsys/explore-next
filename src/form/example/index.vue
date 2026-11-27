<script setup lang="ts">
import { ref } from 'vue'
import { Snackbar } from '@varlet/ui'
import { getBrowserTheme, watchTheme } from '@varlet/cli/client'
import EnForm from '../EnForm'
import EnProvider from '../../provider/EnProvider'
import EnThemeProvider from '../../provider/EnThemeProvider'
import type { ThemePreset, ThemeScheme } from '../../provider/theme'
import type { EnFormItemConfig } from '../types'

const lastPayload = ref<Record<string, any> | null>(null)
const softLastPayload = ref<Record<string, any> | null>(null)
const preset = ref<ThemePreset>('md3')
const scheme = ref<ThemeScheme>('light')

const syncTheme = (theme: string) => {
  preset.value = theme.startsWith('soft') ? 'soft' : theme.startsWith('md3') ? 'md3' : 'md2'
  scheme.value = theme.toLowerCase().includes('dark') ? 'dark' : 'light'
}
syncTheme(getBrowserTheme())
watchTheme((theme) => syncTheme(theme))

const items: EnFormItemConfig[] = [
  { key: 'name', title: '姓名', required: true, help: '请输入与身份证一致的真实姓名' },
  {
    key: 'gender',
    title: '性别',
    type: 'radio',
    options: [
      { text: '男', value: 'M' },
      { text: '女', value: 'F' },
    ],
  },
  {
    key: 'college',
    title: '学院',
    type: 'select',
    required: true,
    help: '用于匹配所属院系审批流程',
    helpMode: 'inline',
    options: ['计算机学院', '软件学院', '电子信息学院', '外国语学院'],
  },
  { key: 'birthday', title: '出生日期', type: 'date' },
  {
    key: 'meetingTime',
    title: '预约时间',
    type: 'datetime',
    append: '字段外提示：请至少提前 24 小时预约，系统将自动发送短信提醒',
  },
  { key: 'region', title: '所在地区', type: 'address', level: 3 },
  { key: 'scoreA', title: '平时成绩', type: 'number', defaultValue: 80 },
  { key: 'scoreB', title: '期末成绩', type: 'number', defaultValue: 90 },
  { key: 'totalScore', title: '总分', type: 'computed', formula: 'SUM([scoreA], [scoreB])' },
  { key: 'rate', title: '满意度', type: 'rate', defaultValue: 4 },
  {
    key: 'avatar',
    title: '证件照',
    type: 'uploader',
    help: '支持单张图片上传',
    defaultProps: {
      accept: 'image/*',
    },
  },
  {
    key: 'attachments',
    title: '附件材料',
    type: 'uploader',
    help: '支持多文件上传，最多 3 个文件',
    defaultProps: {
      type: 'text',
      maxNum: 3,
      multiple: true,
      uploadText: '上传附件',
    },
  },
  { key: 'agree', title: '开启通知', type: 'switch', defaultValue: true },
]

const softItems: EnFormItemConfig[] = [
  {
    key: 'leaveType',
    title: '请假类型',
    type: 'select',
    required: true,
    help: '请选择与实际情况相符的请假类别',
    options: ['事假', '病假', '公假', '其他'],
  },
  { key: 'startDate', title: '开始日期', type: 'date', required: true },
  { key: 'returnTime', title: '返校时间', type: 'datetime', required: true },
  { key: 'destination', title: '前往地区', type: 'address', level: 3 },
  {
    key: 'reason',
    title: '请假事由',
    type: 'textarea',
    required: true,
    placeholder: '简明扼要说明请假原因',
    exProps: { rows: 3 },
  },
  {
    key: 'notifyWays',
    title: '通知方式',
    type: 'checkbox',
    options: ['短信', '邮件', '站内信'],
    defaultValue: ['站内信'],
  },
  { key: 'urgent', title: '紧急审批', type: 'switch', defaultValue: false },
]

const onBeforeSubmit = ({ formatForm }: { formatForm: Record<string, any> }) => {
  lastPayload.value = formatForm
  Snackbar.success(`校验通过，总分=${formatForm.totalScore}`)
  return false
}

const onSoftBeforeSubmit = ({ formatForm }: { formatForm: Record<string, any> }) => {
  softLastPayload.value = formatForm
  Snackbar.success('柔和填充表单校验通过')
  return false
}
</script>

<template>
  <en-theme-provider :preset="preset" :scheme="scheme">
    <en-provider :config="{ uploader: { uploadUrl: '/api/mock-upload' } }">
      <div style="padding: 12px; display: flex; flex-direction: column; gap: 16px">
        <div>
          <en-form title="学生信息登记" inset :form="items" :before-submit="onBeforeSubmit" />
          <pre
            v-if="lastPayload"
            style="margin-top: 12px; padding: 10px; font-size: 12px; background: var(--en-surface-muted, var(--color-surface-container)); color: var(--en-text, var(--color-text)); border-radius: 8px; overflow: auto"
          >{{ JSON.stringify(lastPayload, null, 2) }}</pre>
        </div>

        <div>
          <en-form
            title="请假申请（柔和填充风格）"
            inset
            field-variant="soft"
            submit-button-text="提交申请"
            :form="softItems"
            :before-submit="onSoftBeforeSubmit"
          />
          <pre
            v-if="softLastPayload"
            style="margin-top: 12px; padding: 10px; font-size: 12px; background: var(--en-surface-muted, var(--color-surface-container)); color: var(--en-text, var(--color-text)); border-radius: 8px; overflow: auto"
          >{{ JSON.stringify(softLastPayload, null, 2) }}</pre>
        </div>
      </div>
    </en-provider>
  </en-theme-provider>
</template>

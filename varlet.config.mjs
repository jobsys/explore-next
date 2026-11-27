import fs from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from '@varlet/cli'
import tailwindcss from '@tailwindcss/vite'

const rootDir = dirname(fileURLToPath(import.meta.url))
const tailwindCssPath = resolve(rootDir, 'styles/tailwind.css').replace(/\\/g, '/')
const pkg = JSON.parse(fs.readFileSync(new URL('./package.json', import.meta.url), 'utf8'))
const versionLabel = `v${pkg.version}`

const themes = [
  { 'zh-CN': 'Md2 亮色', value: 'lightTheme' },
  { 'zh-CN': 'Md2 暗色', value: 'darkTheme' },
  { 'zh-CN': 'Md3 亮色', value: 'md3LightTheme' },
  { 'zh-CN': 'Md3 暗色', value: 'md3DarkTheme' },
]

export default defineConfig({
  name: 'ExploreNext',
  namespace: 'en',
  title: 'Explore Next',
  logo: 'logo.svg',
  useMobile: true,
  defaultLightTheme: 'md3LightTheme',
  defaultDarkTheme: 'md3DarkTheme',
  directives: ['directives'],
  vitePlugins: (plugins) => [
    ...plugins,
    {
      name: 'explore-next-tailwind-entry',
      transform(code, id) {
        if (id.replace(/\\/g, '/').endsWith('/.varlet/site/mobile/main.ts')) {
          return `import '${tailwindCssPath}';\n${code}`
        }
      },
    },
    ...tailwindcss(),
  ],
  pc: {
    title: {
      'zh-CN': 'Explore Next - 现代化 Vue3 + Varlet 移动端组件库',
    },
    redirect: '/home',
    header: {
      currentVersion: versionLabel,
      versions: [
        {
          name: 'explore-next',
          items: [{ label: versionLabel, link: '#' }],
        },
      ],
      github: 'https://github.com/jobsys/explore-next',
      changelog: '',
      playground: '',
      ai: '',
      i18n: { 'zh-CN': '中文', 'en-US': '' },
      themes,
    },
    menu: [
      {
        text: { 'zh-CN': '开发指南' },
        type: 1,
      },
      {
        text: { 'zh-CN': '快速开始' },
        doc: 'home',
        type: 3,
      },
      {
        text: { 'zh-CN': '基础架构' },
        type: 1,
      },
      {
        text: { 'zh-CN': 'Provider 全局配置与主题' },
        doc: 'provider',
        type: 2,
      },
      {
        text: { 'zh-CN': '基础组件' },
        type: 1,
      },
      {
        text: { 'zh-CN': 'EnButton 按钮' },
        doc: 'button',
        type: 2,
      },
      {
        text: { 'zh-CN': 'EnUploader 文件上传' },
        doc: 'uploader',
        type: 2,
      },
      {
        text: { 'zh-CN': 'EnForm 表单' },
        doc: 'form',
        type: 2,
      },
      {
        text: { 'zh-CN': 'EnSearch 搜索栏' },
        doc: 'search',
        type: 2,
      },
      {
        text: { 'zh-CN': 'EnPagination 分页列表' },
        doc: 'pagination',
        type: 2,
      },
      {
        text: { 'zh-CN': 'EnSignaturePad 手写签名' },
        doc: 'signature-pad',
        type: 2,
      },
      {
        text: { 'zh-CN': 'EnSurvey 问卷调查' },
        doc: 'survey',
        type: 2,
      },
      {
        text: { 'zh-CN': 'EnFilePreview 文件预览' },
        doc: 'file-preview',
        type: 2,
      },
      {
        text: { 'zh-CN': 'EnCopy 一键复制' },
        doc: 'copy',
        type: 2,
      },
      {
        text: { 'zh-CN': 'EnPassword 密码强度输入' },
        doc: 'password',
        type: 2,
      },
    ],
  },
  mobile: {
    title: {
      'zh-CN': 'Explore Next',
    },
    redirect: '/button',
    header: {
      github: 'https://github.com/jobsys/explore-next',
      i18n: { 'zh-CN': '中文', 'en-US': '' },
      themes,
    },
  },
})

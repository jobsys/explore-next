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
  { 'zh-CN': 'Soft 亮色', value: 'softLightTheme' },
  { 'zh-CN': 'Soft 暗色', value: 'softDarkTheme' },
]

export default defineConfig({
  name: 'ExploreNext',
  namespace: 'en',
  title: 'Explore Next',
  logo: 'logo.svg',
  useMobile: true,
  defaultLightTheme: 'md3LightTheme',
  defaultDarkTheme: 'md3DarkTheme',
  softLightTheme: {
    'color-body': '#f7f9fa',
    'color-index-page-background': '#f7f9fa',
    'color-index-page-get-started-button': '#1ea69a',
    'color-index-page-feature-background': '#ffffff',
    'color-index-page-logo-mask-background':
      'linear-gradient(-45deg, rgba(30, 166, 154, 0.28) 0%, rgba(56, 189, 248, 0.28) 100%)',
    'color-index-page-second-text-color': 'rgba(15, 23, 42, 0.65)',
    'color-index-page-divider-color': 'rgba(15, 23, 42, 0.06)',
    'card-border-radius': '20px',
    'code-example-border-radius': '14px',
    'color-bar': '#ffffff',
    'color-text': 'rgba(15, 23, 42, 0.85)',
    'color-sub-text': '#64748b',
    'color-border': 'rgba(15, 23, 42, 0.06)',
    'color-shadow': 'rgba(15, 23, 42, 0.04)',
    'color-introduce-border': '#1ea69a',
    'color-primary': '#1ea69a',
    'color-link': '#1ea69a',
    'color-type': '#1ea69a',
    'color-loading-bar': '#1ea69a',
    'color-side-bar': '#1ea69a',
    'color-side-bar-active-background': 'rgba(30, 166, 154, 0.12)',
    'color-app-bar': '#1ea69a',
    'color-nav-button-hover-background': 'rgba(15, 23, 42, 0.05)',
    'color-mobile-cell-hover': '#1ea69a',
    'color-pc-language-active': '#1ea69a',
    'color-pc-language-active-background': 'rgba(30, 166, 154, 0.12)',
    'color-mobile-language-active': '#1ea69a',
    'color-mobile-language-active-background': 'rgba(30, 166, 154, 0.12)',
    'color-pc-theme-active': '#1ea69a',
    'color-pc-theme-active-background': 'rgba(30, 166, 154, 0.12)',
    'color-mobile-theme-active': '#1ea69a',
    'color-mobile-theme-active-background': 'rgba(30, 166, 154, 0.12)',
    'color-mobile-body': '#f7f9fa',
    'color-hl-background': '#f4f6f8',
    'color-hl-code': '#334155',
    'color-hl-border': 'rgba(15, 23, 42, 0.06)',
    'color-hl-group-a': '#64748b',
    'color-hl-group-b': '#1ea69a',
    'color-hl-group-c': '#0284c7',
    'color-hl-group-d': '#dc2626',
    'color-hl-group-e': '#0284c7',
    'color-hl-group-f': '#0284c7',
    'color-hl-group-g': '#0284c7',
    'color-hl-group-h': '#0f766e',
    'color-hl-group-i': '#0f766e',
  },
  softDarkTheme: {
    'color-body': '#141418',
    'color-index-page-background': '#141418',
    'color-index-page-get-started-button': '#4fd1c5',
    'color-index-page-feature-background': '#1c1c22',
    'color-index-page-logo-mask-background':
      'linear-gradient(-45deg, rgba(79, 209, 197, 0.3) 0%, rgba(56, 189, 248, 0.3) 100%)',
    'color-index-page-second-text-color': 'rgba(255, 255, 255, 0.72)',
    'color-index-page-divider-color': 'rgba(255, 255, 255, 0.08)',
    'card-border-radius': '20px',
    'code-example-border-radius': '14px',
    'color-bar': '#1c1c22',
    'color-text': 'rgba(255, 255, 255, 0.88)',
    'color-sub-text': 'rgba(255, 255, 255, 0.6)',
    'color-border': 'rgba(255, 255, 255, 0.08)',
    'color-shadow': '#0d0d10',
    'color-introduce-border': '#4fd1c5',
    'color-primary': '#4fd1c5',
    'color-link': '#4fd1c5',
    'color-type': '#4fd1c5',
    'color-loading-bar': '#4fd1c5',
    'color-side-bar': '#4fd1c5',
    'color-side-bar-active-background': 'rgba(79, 209, 197, 0.16)',
    'color-app-bar': '#1c1c22',
    'color-nav-button-hover-background': 'rgba(255, 255, 255, 0.08)',
    'color-mobile-cell-hover': '#4fd1c5',
    'color-pc-language-active': '#4fd1c5',
    'color-pc-language-active-background': 'rgba(79, 209, 197, 0.16)',
    'color-mobile-language-active': '#4fd1c5',
    'color-mobile-language-active-background': 'rgba(79, 209, 197, 0.16)',
    'color-pc-theme-active': '#4fd1c5',
    'color-pc-theme-active-background': 'rgba(79, 209, 197, 0.16)',
    'color-mobile-theme-active': '#4fd1c5',
    'color-mobile-theme-active-background': 'rgba(79, 209, 197, 0.16)',
    'color-mobile-body': '#141418',
    'color-hl-background': '#1e1e26',
    'color-hl-code': '#e2e8f0',
    'color-hl-border': 'rgba(255, 255, 255, 0.08)',
    'color-hl-group-a': '#94a3b8',
    'color-hl-group-b': '#4fd1c5',
    'color-hl-group-c': '#7dd3fc',
    'color-hl-group-d': '#fca5a5',
    'color-hl-group-e': '#7dd3fc',
    'color-hl-group-f': '#7dd3fc',
    'color-hl-group-g': '#7dd3fc',
    'color-hl-group-h': '#99f6e4',
    'color-hl-group-i': '#99f6e4',
  },
  directives: ['directives'],
  vitePlugins: (plugins) => [
    ...plugins,
    {
      name: 'explore-next-no-prebundle-varlet-client',
      config() {
        return {
          optimizeDeps: {
            exclude: ['@varlet/cli/client'],
          },
        }
      },
    },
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
      {
        text: { 'zh-CN': 'EnSegmented 分段控制器' },
        doc: 'segmented',
        type: 2,
      },
      {
        text: { 'zh-CN': '业务组件' },
        type: 1,
      },
      {
        text: { 'zh-CN': 'EnSurvey 问卷调查' },
        doc: 'survey',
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

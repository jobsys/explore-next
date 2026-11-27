import { computed, defineComponent, onUnmounted, provide, watchEffect, type PropType } from 'vue'
import { StyleProvider, type ThemesToRemOptions, type ThemesToViewportOptions } from '@varlet/ui'
import {
  applyRootThemeVariables,
  createExploreThemeVars,
  DEFAULT_PRIMARY_COLOR,
  type ThemePreset,
  type ThemeScheme,
  type ThemeUnit,
} from './theme'
import { EN_THEME_CONTEXT } from './useTheme'

export const enThemeProviderProps = {
  /**
   * 设计系统预设：md3 / md2 / soft
   */
  preset: {
    type: String as PropType<ThemePreset>,
    default: 'md3',
  },
  /**
   * 明暗模式：light / dark
   */
  scheme: {
    type: String as PropType<ThemeScheme>,
    default: 'light',
  },
  /**
   * 品牌主色（支持 3/6 位 Hex，自动计算 HSL 与容器色阶）
   */
  colorPrimary: {
    type: String,
    default: DEFAULT_PRIMARY_COLOR,
  },
  /**
   * 主题变量单位适配：px / viewport / rem
   */
  unit: {
    type: String as PropType<ThemeUnit>,
    default: 'px',
  },
  /**
   * unit="viewport" 时透传给 Themes.toViewport 的配置
   */
  viewportOptions: {
    type: Object as PropType<ThemesToViewportOptions>,
    default: undefined,
  },
  /**
   * unit="rem" 时透传给 Themes.toRem 的配置
   */
  remOptions: {
    type: Object as PropType<ThemesToRemOptions>,
    default: undefined,
  },
  /**
   * 额外的 CSS 变量覆盖
   */
  vars: {
    type: Object as PropType<Record<string, string>>,
    default: () => ({}),
  },
  /**
   * 是否同步写入 document.documentElement，保证 Teleport 弹层也能继承主题变量
   */
  syncRoot: {
    type: Boolean,
    default: true,
  },
}

/**
 * EnThemeProvider 统一主题容器
 */
export default defineComponent({
  name: 'EnThemeProvider',
  props: enThemeProviderProps,
  setup(props, { slots }) {
    const themeVars = computed(() =>
      createExploreThemeVars({
        preset: props.preset,
        scheme: props.scheme,
        colorPrimary: props.colorPrimary,
        unit: props.unit,
        viewportOptions: props.viewportOptions,
        remOptions: props.remOptions,
        vars: props.vars,
      })
    )

    const appliedKeys = new Set<string>()
    let syncedRootAttrs = false

    watchEffect(() => {
      if (!props.syncRoot || typeof document === 'undefined') {
        return
      }
      applyRootThemeVariables(document.documentElement, themeVars.value, appliedKeys)
      document.documentElement.setAttribute('data-en-preset', props.preset)
      document.documentElement.setAttribute('data-en-scheme', props.scheme)
      syncedRootAttrs = true
    })

    onUnmounted(() => {
      if (typeof document === 'undefined') {
        return
      }
      for (const key of appliedKeys) {
        document.documentElement.style.removeProperty(key)
      }
      appliedKeys.clear()
      if (syncedRootAttrs) {
        document.documentElement.removeAttribute('data-en-preset')
        document.documentElement.removeAttribute('data-en-scheme')
        syncedRootAttrs = false
      }
    })

    provide(EN_THEME_CONTEXT, {
      get preset() {
        return props.preset
      },
      get scheme() {
        return props.scheme
      },
      get colorPrimary() {
        return props.colorPrimary
      },
      get unit() {
        return props.unit
      },
      get vars() {
        return themeVars.value
      },
    })

    const VarStyleProvider = StyleProvider.Component

    return () => (
      <VarStyleProvider
        class={['en-theme-provider', `en-theme-provider--${props.preset}`]}
        data-en-preset={props.preset}
        data-en-scheme={props.scheme}
        styleVars={themeVars.value}
      >
        {slots.default?.()}
      </VarStyleProvider>
    )
  },
})

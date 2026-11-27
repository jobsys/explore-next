import { defineComponent, provide, reactive, readonly, watch, type PropType } from 'vue'
import { EN_CONFIG, mergeConfig } from './config'

export type EnGlobalConfig = Record<string, Record<string, any>>

export const enProviderProps = {
  /**
   * 任意组件命名空间的全局配置覆盖包，例如 `{ button: { round: false }, pagination: { pageSize: 20 } }`
   */
  config: {
    type: Object as PropType<EnGlobalConfig>,
    default: () => ({}),
  },
}

/**
 * EnProvider 全局配置注入容器
 */
export default defineComponent({
  name: 'EnProvider',
  inheritAttrs: false,
  props: enProviderProps,
  setup(props, { slots }) {
    const state = reactive<EnGlobalConfig>(mergeConfig({}, props.config || {}))

    provide(EN_CONFIG, readonly(state))

    watch(
      () => props.config,
      (next) => {
        const merged = mergeConfig({}, next || {})
        for (const key of Object.keys(state)) {
          if (!(key in merged)) {
            delete state[key]
          }
        }
        Object.assign(state, merged)
      },
      { deep: true }
    )

    return () => slots.default?.() ?? null
  },
})

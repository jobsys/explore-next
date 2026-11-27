import { defineComponent } from 'vue'

/**
 * 计算字段组件（运行时不渲染 UI，由 EnForm watcher 驱动公式求值）
 */
export default defineComponent({
  name: 'EnComputedField',
  props: {
    /** 计算公式 DSL，如 "SUM([q1], [q2])" */
    formula: { type: String, default: '' },
  },
  setup() {
    return () => null
  },
})

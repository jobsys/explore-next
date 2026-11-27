import { defineComponent, type PropType } from 'vue'
import { Slider as VarSlider } from '@varlet/ui'
import FieldShell from './FieldShell'
import type { EnFormRule } from './types'

export default defineComponent({
  name: 'EnSlider',
  props: {
    modelValue: { type: [Number, Array] as PropType<number | number[]>, default: 0 },
    label: { type: String, default: '' },
    required: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    help: { type: [String, Object] as PropType<any>, default: '' },
    helpMode: { type: String as PropType<'tooltip' | 'inline' | 'bottom'>, default: 'tooltip' },
    append: { type: [String, Object] as PropType<any>, default: '' },
    rules: { type: Array as PropType<EnFormRule[]>, default: () => [] },
    defaultProps: { type: Object as PropType<Record<string, any>>, default: () => ({}) },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    return () => (
      <FieldShell
        modelValue={props.modelValue}
        label={props.label}
        required={props.required}
        disabled={props.disabled}
        readonly={props.readonly}
        help={props.help}
        helpMode={props.helpMode}
        append={props.append}
        rules={props.rules}
        vertical
      >
        <VarSlider
          modelValue={props.modelValue}
          onUpdate:modelValue={(v: number | number[]) => emit('update:modelValue', v)}
          disabled={props.disabled}
          readonly={props.readonly}
          {...props.defaultProps}
        />
      </FieldShell>
    )
  },
})

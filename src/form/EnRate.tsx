import { defineComponent, type PropType } from 'vue'
import { Rate as VarRate } from '@varlet/ui'
import FieldShell from './FieldShell'
import type { EnFormRule } from './types'

export default defineComponent({
  name: 'EnRate',
  props: {
    modelValue: { type: Number as PropType<number | null>, default: 0 },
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
        isPicker
      >
        <VarRate
          modelValue={props.modelValue ?? 0}
          onUpdate:modelValue={(v: number | string) => emit('update:modelValue', Number(v))}
          disabled={props.disabled}
          readonly={props.readonly}
          {...props.defaultProps}
        />
      </FieldShell>
    )
  },
})

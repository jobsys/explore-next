import { computed, defineComponent, type PropType } from 'vue'
import { Checkbox as VarCheckbox, CheckboxGroup as VarCheckboxGroup } from '@varlet/ui'
import FieldShell from './FieldShell'
import { normalizeOptions } from './utils'
import type { EnFormRule, EnOptionItem } from './types'

export default defineComponent({
  name: 'EnCheckbox',
  props: {
    modelValue: { type: Array as PropType<any[]>, default: () => [] },
    options: {
      type: [Array, Function] as PropType<EnOptionItem[] | string[] | number[] | (() => any[])>,
      default: () => [],
    },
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
    const normalizedOptions = computed(() => normalizeOptions(props.options))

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
        vertical
      >
        <VarCheckboxGroup
          modelValue={props.modelValue || []}
          onUpdate:modelValue={(v: any[]) => emit('update:modelValue', v)}
          direction="horizontal"
          {...props.defaultProps}
        >
          {normalizedOptions.value.map((opt) => (
            <VarCheckbox
              key={String(opt.value)}
              checkedValue={opt.value}
              disabled={props.disabled || props.readonly || opt.disabled}
            >
              {opt.text}
            </VarCheckbox>
          ))}
        </VarCheckboxGroup>
      </FieldShell>
    )
  },
})

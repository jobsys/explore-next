import { defineComponent, type PropType } from 'vue'
import FieldShell from './FieldShell'
import EnUploader from '../uploader/EnUploader'
import type { EnFormRule } from './types'

export default defineComponent({
  name: 'EnFieldUploader',
  props: {
    modelValue: { type: [Object, Array] as PropType<any>, default: () => ({}) },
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
        vertical
      >
        <EnUploader
          modelValue={props.modelValue}
          onUpdate:modelValue={(v: any) => emit('update:modelValue', v)}
          disabled={props.disabled}
          readonly={props.readonly}
          {...props.defaultProps}
        />
      </FieldShell>
    )
  },
})

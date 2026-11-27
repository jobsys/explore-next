import { computed, defineComponent, ref, watch, type PropType } from 'vue'
import { TimePicker as VarTimePicker } from '@varlet/ui'
import EnField from './EnField'
import PickerPopup from './PickerPopup'
import type { EnFieldVariant, EnFormRule } from './types'

export default defineComponent({
  name: 'EnTime',
  props: {
    modelValue: { type: String, default: '' },
    useSeconds: { type: Boolean, default: false },
    label: { type: String, default: '' },
    placeholder: { type: String, default: '' },
    required: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    clearable: { type: Boolean, default: true },
    help: { type: [String, Object] as PropType<any>, default: '' },
    helpMode: { type: String as PropType<'tooltip' | 'inline' | 'bottom'>, default: 'tooltip' },
    append: { type: [String, Object] as PropType<any>, default: '' },
    variant: { type: String as PropType<EnFieldVariant>, default: undefined },
    rules: { type: Array as PropType<EnFormRule[]>, default: () => [] },
    fieldProps: { type: Object as PropType<Record<string, any>>, default: () => ({}) },
    defaultProps: { type: Object as PropType<Record<string, any>>, default: () => ({}) },
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { emit, slots }) {
    const show = ref(false)
    const draftTime = ref('09:00')

    watch(
      () => [show.value, props.modelValue],
      () => {
        draftTime.value = props.modelValue || (props.useSeconds ? '09:00:00' : '09:00')
      },
      { immediate: true }
    )

    const displayText = computed(() => props.modelValue || '')

    const onOpen = () => {
      if (props.disabled || props.readonly) return
      show.value = true
    }

    const onConfirm = () => {
      emit('update:modelValue', draftTime.value)
      emit('change', draftTime.value)
      show.value = false
    }

    return () => (
      <>
        <EnField
          modelValue={displayText.value}
          label={props.label}
          placeholder={props.placeholder}
          required={props.required}
          disabled={props.disabled}
          readonly={props.readonly}
          help={props.help}
          helpMode={props.helpMode}
          append={props.append}
          variant={props.variant}
          rules={props.rules}
          fieldProps={props.fieldProps}
          clearable={props.clearable}
          isPicker
          onClick={onOpen}
          onClear={() => {
            emit('update:modelValue', '')
            emit('change', '')
          }}
        >
          {slots}
        </EnField>

        <PickerPopup
          show={show.value}
          onUpdate:show={(v: boolean) => (show.value = v)}
          title={props.label || '选择时间'}
          onConfirm={onConfirm}
        >
          <VarTimePicker
            modelValue={draftTime.value}
            onUpdate:modelValue={(v: string) => (draftTime.value = v)}
            format="24hr"
            useSeconds={props.useSeconds}
            elevation={false}
            {...props.defaultProps}
          />
        </PickerPopup>
      </>
    )
  },
})

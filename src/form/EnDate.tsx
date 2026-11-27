import { computed, defineComponent, ref, watch, type PropType } from 'vue'
import { DatePicker as VarDatePicker, type DatePickerType } from '@varlet/ui'
import dayjs, { isDayjs } from 'dayjs'
import EnField from './EnField'
import PickerPopup from './PickerPopup'
import type { EnFieldVariant, EnFormRule } from './types'

export default defineComponent({
  name: 'EnDate',
  props: {
    modelValue: { type: [String, Object] as PropType<any>, default: null },
    type: { type: String as PropType<DatePickerType>, default: 'date' },
    format: { type: String, default: 'YYYY-MM-DD' },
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
    const draftDate = ref<string>(dayjs().format('YYYY-MM-DD'))

    const toDateString = (val: any): string => {
      if (!val) return ''
      if (isDayjs(val)) return val.format(props.format)
      if (val instanceof Date) return dayjs(val).format(props.format)
      return String(val)
    }

    watch(
      () => [show.value, props.modelValue],
      () => {
        if (props.modelValue) {
          const d = isDayjs(props.modelValue) ? props.modelValue : dayjs(props.modelValue)
          draftDate.value = d.isValid() ? d.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD')
        } else {
          draftDate.value = dayjs().format('YYYY-MM-DD')
        }
      },
      { immediate: true }
    )

    const displayText = computed(() => toDateString(props.modelValue))

    const onOpen = () => {
      if (props.disabled || props.readonly) return
      show.value = true
    }

    const onConfirm = () => {
      const formatted = dayjs(draftDate.value).format(props.format)
      emit('update:modelValue', formatted)
      emit('change', formatted)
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
          title={props.label || '选择日期'}
          onConfirm={onConfirm}
        >
          <VarDatePicker
            type={props.type}
            modelValue={draftDate.value}
            onUpdate:modelValue={(v: string | string[]) => {
              draftDate.value = Array.isArray(v) ? v[0] : v
            }}
            elevation={false}
            {...props.defaultProps}
          />
        </PickerPopup>
      </>
    )
  },
})

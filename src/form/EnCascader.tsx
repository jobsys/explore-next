import { computed, defineComponent, ref, watch, type PropType } from 'vue'
import { Picker } from '@varlet/ui'
import { isArray, last } from 'lodash-es'
import { useFindLabelsFromPath } from '../hooks'
import EnField from './EnField'
import PickerPopup from './PickerPopup'
import { normalizeOptions } from './utils'
import type { EnFieldVariant, EnFormRule, EnOptionItem } from './types'

const VarPicker = Picker.Component

export default defineComponent({
  name: 'EnCascader',
  props: {
    modelValue: { type: [Array, String, Number] as PropType<any>, default: () => [] },
    options: {
      type: [Array, Function] as PropType<EnOptionItem[] | (() => EnOptionItem[])>,
      default: () => [],
    },
    textKey: { type: String, default: 'text' },
    valueKey: { type: String, default: 'value' },
    childrenKey: { type: String, default: 'children' },
    displayTextType: { type: String as PropType<'all' | 'last'>, default: 'all' },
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
    const pickerRef = ref<any>(null)
    const normalizedOptions = computed(() => normalizeOptions(props.options))
    const draftValues = ref<(string | number)[]>([])

    watch(
      () => [show.value, props.modelValue],
      () => {
        draftValues.value = isArray(props.modelValue)
          ? [...props.modelValue]
          : props.modelValue
            ? [props.modelValue]
            : []
      },
      { immediate: true }
    )

    const displayText = computed(() => {
      const path = isArray(props.modelValue)
        ? props.modelValue
        : props.modelValue
          ? [props.modelValue]
          : []
      if (!path.length) return ''
      const texts = useFindLabelsFromPath(normalizedOptions.value, path, {
        value: props.valueKey,
        label: props.textKey,
        children: props.childrenKey,
      })
      return props.displayTextType === 'last' ? String(last(texts) ?? '') : texts.join('/')
    })

    const onOpen = () => {
      if (props.disabled || props.readonly) return
      show.value = true
    }

    const onConfirm = () => {
      if (pickerRef.value?.confirm) {
        pickerRef.value.confirm()
      } else {
        const result = [...draftValues.value]
        emit('update:modelValue', result)
        emit('change', result)
        show.value = false
      }
    }

    const onPickerConfirm = (values: (string | number)[]) => {
      const result = [...(values || [])]
      emit('update:modelValue', result)
      emit('change', result)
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
            emit('update:modelValue', [])
            emit('change', [])
          }}
        >
          {slots}
        </EnField>

        <PickerPopup
          show={show.value}
          onUpdate:show={(v: boolean) => (show.value = v)}
          title={props.label || '请选择'}
          onConfirm={onConfirm}
        >
          <VarPicker
            ref={pickerRef}
            cascade
            columns={normalizedOptions.value}
            textKey={props.textKey}
            valueKey={props.valueKey}
            childrenKey={props.childrenKey}
            modelValue={draftValues.value}
            onUpdate:modelValue={(v: (string | number)[]) => (draftValues.value = v)}
            onConfirm={onPickerConfirm}
            toolbar={false}
            {...props.defaultProps}
          />
        </PickerPopup>
      </>
    )
  },
})

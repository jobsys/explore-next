import { computed, defineComponent, ref, watch, type PropType } from 'vue'
import { Input as VarInput, Picker } from '@varlet/ui'
import EnField from './EnField'
import PickerPopup from './PickerPopup'
import { normalizeOptions } from './utils'
import type { EnFieldVariant, EnFormRule, EnOptionItem } from './types'

const VarPicker = Picker.Component

export default defineComponent({
  name: 'EnSelect',
  props: {
    modelValue: { type: [String, Number, Boolean] as PropType<any>, default: '' },
    options: {
      type: [Array, Function] as PropType<EnOptionItem[] | string[] | number[] | (() => any[])>,
      default: () => [],
    },
    searchable: { type: Boolean, default: false },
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
    const keyword = ref('')
    const allOptions = computed(() => normalizeOptions(props.options))

    const filteredOptions = computed(() => {
      const kw = keyword.value.trim().toLowerCase()
      if (!kw) return allOptions.value
      return allOptions.value.filter((opt) => String(opt.text ?? '').toLowerCase().includes(kw))
    })

    const draftValues = ref<(string | number)[]>([])

    watch(
      () => [show.value, props.modelValue],
      () => {
        if (props.modelValue !== undefined && props.modelValue !== null && props.modelValue !== '') {
          draftValues.value = [props.modelValue]
        } else if (filteredOptions.value.length) {
          draftValues.value = [filteredOptions.value[0].value as string | number]
        } else {
          draftValues.value = []
        }
      },
      { immediate: true }
    )

    const displayText = computed(() => {
      const hit = allOptions.value.find((opt) => opt.value === props.modelValue)
      return hit ? String(hit.text ?? '') : ''
    })

    const onOpen = () => {
      if (props.disabled || props.readonly) return
      keyword.value = ''
      show.value = true
    }

    const onConfirm = () => {
      if (pickerRef.value?.confirm) {
        pickerRef.value.confirm()
      } else {
        const val = draftValues.value[0] ?? filteredOptions.value[0]?.value
        if (val !== undefined) {
          emit('update:modelValue', val)
          emit('change', val)
        }
        show.value = false
      }
    }

    const onPickerConfirm = (values: (string | number)[]) => {
      const val = values?.[0] ?? filteredOptions.value[0]?.value
      if (val !== undefined) {
        emit('update:modelValue', val)
        emit('change', val)
      }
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
          title={props.label || '请选择'}
          onConfirm={onConfirm}
        >
          {(props.searchable || allOptions.value.length > 8) && (
            <div class="en-picker-popup__search">
              <VarInput
                class="en-picker-popup__search-input"
                modelValue={keyword.value}
                onUpdate:modelValue={(v: string) => (keyword.value = v)}
                placeholder="输入关键词筛选"
                variant="outlined"
                size="small"
                hint={false}
                clearable
              />
            </div>
          )}
          <VarPicker
            ref={pickerRef}
            columns={[filteredOptions.value]}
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

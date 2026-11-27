import { computed, defineComponent, ref, watch, type PropType } from 'vue'
import { Picker } from '@varlet/ui'
import { isArray, last } from 'lodash-es'
import { useFindLabelsFromPath } from '../hooks'
import EnField from './EnField'
import PickerPopup from './PickerPopup'
import { addressData, useAddressFullCode } from './addressUtils'
import type { EnFieldVariant, EnFormRule } from './types'

const VarPicker = Picker.Component

function trimAddressByLevel(nodes: any[], level: number, depth = 1): any[] {
  return nodes.map((node) => {
    const copy: any = { code: node.code, name: node.name }
    if (depth < level && Array.isArray(node.children) && node.children.length) {
      copy.children = trimAddressByLevel(node.children, level, depth + 1)
    }
    return copy
  })
}

export default defineComponent({
  name: 'EnAddress',
  props: {
    modelValue: { type: [Array, String, Number] as PropType<any>, default: () => [] },
    options: { type: Array as PropType<any[]>, default: undefined },
    level: { type: Number as PropType<1 | 2 | 3>, default: 3 },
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
    const columns = computed(() =>
      props.options?.length ? props.options : trimAddressByLevel(addressData as any[], props.level)
    )
    const draftValues = ref<(string | number)[]>([])

    const resolvedPath = computed(() => {
      if (isArray(props.modelValue)) return props.modelValue
      if (props.modelValue) return useAddressFullCode(props.modelValue, props.level)
      return []
    })

    watch(
      () => [show.value, resolvedPath.value],
      () => {
        draftValues.value = [...resolvedPath.value]
      },
      { immediate: true }
    )

    const displayText = computed(() => {
      if (!resolvedPath.value.length) return ''
      const texts = useFindLabelsFromPath(columns.value, resolvedPath.value, {
        value: 'code',
        label: 'name',
        children: 'children',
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
          title={props.label || '选择地区'}
          onConfirm={onConfirm}
        >
          <VarPicker
            ref={pickerRef}
            cascade
            columns={columns.value}
            textKey="name"
            valueKey="code"
            childrenKey="children"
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

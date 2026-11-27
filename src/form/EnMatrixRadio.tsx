import { computed, defineComponent, type PropType } from 'vue'
import { Radio as VarRadio, RadioGroup as VarRadioGroup } from '@varlet/ui'
import { isFunction, isUndefined } from 'lodash-es'
import FieldShell from './FieldShell'
import { normalizeOptions } from './utils'
import type { EnFormRule, EnOptionItem } from './types'
import './matrix.less'

export interface MatrixRowItem {
  text: string
  value: string | number
}

export function normalizeMatrixRows(
  rows?: (string | number | { text?: string; label?: string; value?: string | number })[] | (() => any[])
): MatrixRowItem[] {
  const list = isFunction(rows) ? rows() : rows
  if (!Array.isArray(list)) return []
  return list.map((item) => {
    if (typeof item === 'string' || typeof item === 'number') {
      return { text: String(item), value: item }
    }
    const text = String(item.text ?? item.label ?? item.value ?? '')
    return { text, value: item.value ?? text }
  })
}

export default defineComponent({
  name: 'EnMatrixRadio',
  props: {
    modelValue: { type: Object as PropType<Record<string, any>>, default: () => ({}) },
    rows: {
      type: [Array, Function] as PropType<any[] | (() => any[])>,
      default: () => [],
    },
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
  emits: ['update:modelValue', 'change'],
  setup(props, { emit }) {
    const normalizedRows = computed(() => normalizeMatrixRows(props.rows))
    const normalizedOptions = computed(() => normalizeOptions(props.options))

    const compiledRules = computed<EnFormRule[]>(() => {
      const base = [...(props.rules || [])]
      if (props.required && !props.readonly && !props.disabled) {
        base.unshift((val: Record<string, any>) => {
          const allAnswered = normalizedRows.value.every((r) => {
            const v = val?.[r.value]
            return !isUndefined(v) && v !== null && v !== ''
          })
          return allAnswered ? true : `请完整选择${props.label || '每一行'}`
        })
      }
      return base
    })

    const onRowChange = (rowKey: string | number, val: any) => {
      const next = { ...props.modelValue, [rowKey]: val }
      emit('update:modelValue', next)
      emit('change', next)
    }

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
        rules={compiledRules.value}
        isPicker
        vertical
      >
        <div class="en-matrix">
          <div class="en-matrix__container">
            <table class="en-matrix__table">
              <thead>
                <tr>
                  <th class="en-matrix__row-label" />
                  {normalizedOptions.value.map((opt) => (
                    <th key={String(opt.value)}>{opt.text}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {normalizedRows.value.map((row) => (
                  <tr key={String(row.value)}>
                    <td class="en-matrix__row-label">{row.text}</td>
                    {normalizedOptions.value.map((opt) => (
                      <td key={String(opt.value)}>
                        <div class="en-matrix__cell">
                          <VarRadioGroup
                            modelValue={props.modelValue?.[row.value]}
                            onUpdate:modelValue={(v: any) => onRowChange(row.value, v)}
                            {...props.defaultProps}
                          >
                            <VarRadio
                              checkedValue={opt.value}
                              disabled={props.disabled || props.readonly || opt.disabled}
                            />
                          </VarRadioGroup>
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </FieldShell>
    )
  },
})

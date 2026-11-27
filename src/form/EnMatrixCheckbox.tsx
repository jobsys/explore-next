import { computed, defineComponent, type PropType } from 'vue'
import { Checkbox as VarCheckbox } from '@varlet/ui'
import FieldShell from './FieldShell'
import { normalizeMatrixRows } from './EnMatrixRadio'
import { normalizeOptions } from './utils'
import type { EnFormRule, EnOptionItem } from './types'
import './matrix.less'

export default defineComponent({
  name: 'EnMatrixCheckbox',
  props: {
    modelValue: { type: Object as PropType<Record<string, any[]>>, default: () => ({}) },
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
        base.unshift((val: Record<string, any[]>) => {
          const allAnswered = normalizedRows.value.every((r) => {
            const arr = val?.[r.value]
            return Array.isArray(arr) && arr.length > 0
          })
          return allAnswered ? true : `请完整勾选${props.label || '每一行'}`
        })
      }
      return base
    })

    const toggleCell = (rowKey: string | number, optValue: any, checked: boolean) => {
      const current = Array.isArray(props.modelValue?.[rowKey])
        ? [...props.modelValue[rowKey]]
        : []
      const exists = current.includes(optValue)
      if (checked && !exists) {
        current.push(optValue)
      } else if (!checked && exists) {
        current.splice(current.indexOf(optValue), 1)
      }
      const next = { ...props.modelValue, [rowKey]: current }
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
                {normalizedRows.value.map((row) => {
                  const rowValues = Array.isArray(props.modelValue?.[row.value])
                    ? props.modelValue[row.value]
                    : []
                  return (
                    <tr key={String(row.value)}>
                      <td class="en-matrix__row-label">{row.text}</td>
                      {normalizedOptions.value.map((opt) => (
                        <td key={String(opt.value)}>
                          <div class="en-matrix__cell">
                            <VarCheckbox
                              modelValue={rowValues.includes(opt.value)}
                              onUpdate:modelValue={(v: any) =>
                                toggleCell(row.value, opt.value, Boolean(v))
                              }
                              disabled={props.disabled || props.readonly || opt.disabled}
                              {...props.defaultProps}
                            />
                          </div>
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </FieldShell>
    )
  },
})

import { computed, defineComponent, inject, nextTick, ref, watch, type PropType } from 'vue'
import { Icon as VarIcon, Input as VarInput, Tooltip as VarTooltip, type InputType, type Variant } from '@varlet/ui'
import { EMPTY_CONFIG, EN_CONFIG } from '../provider/config'
import { useTheme } from '../provider/useTheme'
import { normalizeRules } from './utils'
import type { EnFieldVariant, EnFormRule } from './types'
import './field.less'

export const enFieldProps = {
  modelValue: { type: [String, Number] as PropType<string | number | null>, default: '' },
  label: { type: String, default: '' },
  type: { type: String as PropType<InputType | 'textarea'>, default: 'text' },
  variant: { type: String as PropType<EnFieldVariant>, default: undefined },
  placeholder: { type: String, default: '' },
  help: { type: [String, Object] as PropType<any>, default: '' },
  helpMode: { type: String as PropType<'tooltip' | 'inline' | 'bottom'>, default: 'tooltip' },
  append: { type: [String, Object] as PropType<any>, default: '' },
  required: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  readonly: { type: Boolean, default: false },
  isLink: { type: Boolean, default: false },
  clearable: { type: Boolean, default: true },
  rows: { type: [Number, String], default: 3 },
  rules: { type: Array as PropType<EnFormRule[]>, default: () => [] },
  isPicker: { type: Boolean, default: false },
  fieldProps: { type: Object as PropType<Record<string, any>>, default: () => ({}) },
}

export default defineComponent({
  name: 'EnField',
  props: enFieldProps,
  emits: ['update:modelValue', 'click', 'clear'],
  setup(props, { emit, slots }) {
    const globalConfig = inject<Record<string, any>>(EN_CONFIG, EMPTY_CONFIG)
    const theme = useTheme()
    const resolvedVariant = computed<EnFieldVariant>(
      () =>
        props.variant ??
        globalConfig?.form?.fieldVariant ??
        (theme.preset === 'soft' ? 'soft' : 'standard')
    )
    const isSoft = computed(() => resolvedVariant.value === 'soft')
    const inputRef = ref<any>(null)
    const isTextarea = computed(() => props.type === 'textarea')
    const inputType = computed<InputType>(() =>
      isTextarea.value ? 'text' : (props.type as InputType)
    )

    watch(
      () => props.modelValue,
      (val, oldVal) => {
        if (props.isPicker && val !== oldVal && val !== undefined && val !== null && val !== '') {
          nextTick(() => {
            inputRef.value?.validate()
          })
        }
      }
    )

    const compiledRules = computed(() =>
      normalizeRules(
        props.rules,
        props.required && !props.readonly && !props.disabled,
        props.label,
        props.isPicker
      )
    )

    const displayLabel = computed(() => {
      if (!props.label) return props.placeholder
      const star = props.required && !props.readonly && !props.disabled ? '* ' : ''
      return `${star}${props.label}`
    })

    return () => {
      const showChevron = (props.isLink || props.isPicker) && !props.disabled && !props.readonly
      const inputSlots: Record<string, any> = {}
      const hasTooltipHelp = Boolean(props.help) && props.helpMode === 'tooltip'
      const hasInlineHelp = Boolean(props.help) && props.helpMode === 'inline'
      const hasBottomHelp = Boolean(props.help) && props.helpMode === 'bottom'

      if (slots['prepend-icon']) {
        inputSlots['prepend-icon'] = slots['prepend-icon']
      }

      const canClearPicker =
        props.isPicker &&
        props.clearable &&
        !props.disabled &&
        !props.readonly &&
        props.modelValue !== undefined &&
        props.modelValue !== null &&
        props.modelValue !== ''

      if (slots['append-icon'] || canClearPicker || hasTooltipHelp || showChevron) {
        inputSlots['append-icon'] = () => (
          <div class="en-field__append-icons">
            {slots['append-icon']?.()}
            {canClearPicker && (
              <span
                class="en-field__clear"
                onClick={(e: Event) => {
                  e.stopPropagation()
                  emit('clear')
                  nextTick(() => {
                    inputRef.value?.validate()
                  })
                }}
              >
                <VarIcon name="close-circle" size={18} />
              </span>
            )}
            {hasTooltipHelp && (
              <span class="en-field__help-trigger" onClick={(e: Event) => e.stopPropagation()}>
                <VarTooltip content={String(props.help)} trigger="click">
                  {{
                    default: () => (
                      <VarIcon class="en-field__help" name="help-circle-outline" size={18} />
                    ),
                  }}
                </VarTooltip>
              </span>
            )}
            {showChevron && <VarIcon class="en-field__chevron" name="chevron-right" size={18} />}
          </div>
        )
      }

      if (slots['extra-message'] || hasBottomHelp) {
        inputSlots['extra-message'] = () => (
          <div class="en-field__extra">
            {slots['extra-message']?.()}
            {hasBottomHelp ? <div class="en-field__help-bottom">{props.help}</div> : null}
          </div>
        )
      }

      return (
        <div
          class={[
            'en-field',
            {
              'en-field--soft': isSoft.value,
              'en-field--picker': props.isPicker,
              'en-field--disabled': props.disabled,
            },
          ]}
          onClick={(e: Event) => emit('click', e)}
        >
          {isSoft.value && props.label && (
            <label class="en-field__label">
              <span>{props.label}</span>
              {props.required && !props.readonly && !props.disabled && (
                <span class="en-field__required">*</span>
              )}
            </label>
          )}
          {hasInlineHelp && (
            <div class="en-field__help-inline">
              <VarIcon name="information-outline" size={14} />
              <span>{props.help}</span>
            </div>
          )}
          <VarInput
            ref={inputRef}
            modelValue={
              props.modelValue === null || props.modelValue === undefined
                ? ''
                : String(props.modelValue)
            }
            onUpdate:modelValue={(val: string) => {
              if (props.isPicker) return
              emit('update:modelValue', props.type === 'number' && val !== '' ? Number(val) : val)
            }}
            type={inputType.value}
            textarea={isTextarea.value}
            rows={isTextarea.value ? props.rows : undefined}
            variant={(isSoft.value ? 'standard' : resolvedVariant.value) as Variant}
            hint={isSoft.value ? false : undefined}
            line={isSoft.value ? false : undefined}
            placeholder={isSoft.value ? props.placeholder : displayLabel.value}
            disabled={props.disabled}
            readonly={props.readonly || props.isPicker}
            clearable={props.clearable && !props.readonly && !props.disabled && !props.isPicker}
            rules={compiledRules.value}
            {...props.fieldProps}
          >
            {inputSlots}
          </VarInput>
          {props.append && <div class="en-field__append-outside">{props.append}</div>}
        </div>
      )
    }
  },
})

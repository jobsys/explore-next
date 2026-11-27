import { computed, defineComponent, inject, type PropType } from 'vue'
import { Form as VarForm, Icon as VarIcon, Tooltip as VarTooltip } from '@varlet/ui'
import { EMPTY_CONFIG, EN_CONFIG } from '../provider/config'
import { useTheme } from '../provider/useTheme'
import { normalizeRules } from './utils'
import type { EnFieldVariant, EnFormRule } from './types'
import './field-shell.less'

/**
 * FieldShell：为 Switch / Radio / Checkbox / Rate / Slider / Uploader 等非 VarInput 控件
 * 提供统一的标签、必填星号、help 提示、append 附注以及 VarForm 校验绑定。
 */
export default defineComponent({
  name: 'EnFieldShell',
  props: {
    modelValue: { type: null as unknown as PropType<any>, default: undefined },
    label: { type: String, default: '' },
    required: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    help: { type: [String, Object] as PropType<any>, default: '' },
    helpMode: { type: String as PropType<'tooltip' | 'inline' | 'bottom'>, default: 'tooltip' },
    append: { type: [String, Object] as PropType<any>, default: '' },
    rules: { type: Array as PropType<EnFormRule[]>, default: () => [] },
    isPicker: { type: Boolean, default: false },
    vertical: { type: Boolean, default: false },
    variant: { type: String as PropType<EnFieldVariant>, default: undefined },
  },
  setup(props, { slots }) {
    const globalConfig = inject<Record<string, any>>(EN_CONFIG, EMPTY_CONFIG)
    const theme = useTheme()
    const isSoft = computed(
      () =>
        (props.variant ??
          globalConfig?.form?.fieldVariant ??
          (theme.preset === 'soft' ? 'soft' : 'standard')) === 'soft'
    )
    const { bindForm } = VarForm.useForm()
    const { errorMessage, validate, resetValidation } = VarForm.useValidation()

    const compiledRules = computed(() =>
      normalizeRules(props.rules, props.required && !props.readonly && !props.disabled, props.label, props.isPicker)
    )

    const doValidate = () => {
      if (!compiledRules.value.length) {
        resetValidation()
        return Promise.resolve(true)
      }
      return validate(compiledRules.value, props.modelValue)
    }

    bindForm?.({
      validate: doValidate,
      resetValidation,
      reset: () => {
        resetValidation()
      },
    })

    return () => (
      <div
        class={[
          'en-field-shell',
          {
            'en-field-shell--soft': isSoft.value,
            'en-field-shell--vertical': props.vertical,
            'en-field-shell--error': Boolean(errorMessage.value),
          },
        ]}
      >
        <div class="en-field-shell__main">
          {props.label && (
            <div class="en-field-shell__label">
              {props.required && !props.readonly && !props.disabled && (
                <span class="en-field-shell__required">*</span>
              )}
              <span>{props.label}</span>
              {props.help && props.helpMode === 'tooltip' && (
                <span class="en-field-shell__help-trigger" onClick={(e: Event) => e.stopPropagation()}>
                  <VarTooltip content={String(props.help)} trigger="click">
                    {{
                      default: () => <VarIcon class="en-field-shell__help" name="help-circle-outline" size={16} />,
                    }}
                  </VarTooltip>
                </span>
              )}
            </div>
          )}
          <div class="en-field-shell__control">{slots.default?.()}</div>
        </div>
        {props.help && (props.helpMode === 'inline' || props.helpMode === 'bottom') && (
          <div class="en-field__help-inline">
            <VarIcon name="information-outline" size={14} />
            <span>{props.help}</span>
          </div>
        )}
        {errorMessage.value && <div class="en-field-shell__error">{errorMessage.value}</div>}
        {props.append && <div class="en-field-shell__append">{props.append}</div>}
      </div>
    )
  },
})

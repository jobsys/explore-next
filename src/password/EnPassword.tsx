import { computed, defineComponent, ref, watch } from 'vue'
import { Input as VarInput } from '@varlet/ui'
import { useComponentConfig } from '../provider/config'
import {
  passwordDefaults,
  passwordNamespace,
  type PasswordStrengthType,
} from './config'
import { passwordProps } from './props'
import './index.less'

const STRENGTH_TYPES: Record<PasswordStrengthType, { regex: RegExp; label: string }> = {
  digit: { regex: /\d/, label: '数字' },
  lower: { regex: /[a-z]/, label: '小写字母' },
  upper: { regex: /[A-Z]/, label: '大写字母' },
  symbol: { regex: /[^a-zA-Z0-9]/, label: '特殊符号' },
}

const DEFAULT_REQUIRE: PasswordStrengthType[] = ['digit', 'lower', 'upper', 'symbol']
const STRENGTH_CLASSES = ['', 'bad', 'weak', 'medium', 'strong'] as const

export default defineComponent({
  name: 'EnPassword',
  props: passwordProps,
  emits: ['update:modelValue', 'change'],
  setup(props, { emit, expose }) {
    const config = useComponentConfig(passwordNamespace, passwordDefaults, props)
    const password = ref(props.modelValue || '')
    const showPassword = ref(false)

    watch(
      () => props.modelValue,
      (val) => {
        const next = val || ''
        if (next !== password.value) {
          password.value = next
        }
      }
    )

    const strength = computed(() => {
      let score = 0
      Object.values(STRENGTH_TYPES).forEach(({ regex }) => {
        if (regex.test(password.value)) {
          score += 1
        }
      })
      return score
    })

    const rules = computed(() => {
      const cfg = config.value
      return {
        min: cfg.min,
        max: cfg.max,
        require: DEFAULT_REQUIRE,
        ...cfg.strengthRules,
      }
    })

    const missingRequirements = computed(() =>
      (rules.value.require || []).filter(
        (type) => STRENGTH_TYPES[type] && !STRENGTH_TYPES[type].regex.test(password.value)
      )
    )

    const showError = computed(() => {
      if (password.value.length === 0) return false
      return (
        (rules.value.min !== undefined && password.value.length < rules.value.min) ||
        (rules.value.max !== undefined && password.value.length > rules.value.max) ||
        missingRequirements.value.length > 0
      )
    })

    const errorMessage = computed(() => {
      const val = password.value
      if (val.length === 0) return ''
      if (rules.value.min !== undefined && val.length < rules.value.min) {
        return `密码长度不能少于 ${rules.value.min} 个字符`
      }
      if (rules.value.max !== undefined && val.length > rules.value.max) {
        return `密码长度不能超过 ${rules.value.max} 个字符`
      }
      if (missingRequirements.value.length > 0) {
        const labels = missingRequirements.value.map((t) => STRENGTH_TYPES[t].label)
        const text =
          labels.length > 1
            ? `${labels.slice(0, -1).join('、')}和${labels[labels.length - 1]}`
            : labels[0]
        return `密码必须包含${text}`
      }
      return ''
    })

    const isValid = computed(() => !showError.value && password.value.length > 0)

    const onUpdateValue = (val: string) => {
      password.value = val
      emit('update:modelValue', val)
      emit('change', val)
    }

    expose({
      strength,
      isValid,
    })

    return () => {
      const cfg = config.value
      const levelClass = STRENGTH_CLASSES[strength.value]

      return (
        <div class="en-password">
          <VarInput
            class="en-password__input"
            modelValue={password.value}
            onUpdate:modelValue={onUpdateValue}
            type={showPassword.value ? 'text' : 'password'}
            variant={cfg.variant}
            size="small"
            hint={false}
            placeholder={cfg.placeholder}
            disabled={props.disabled}
            readonly={props.readonly}
            clearable={cfg.clearable && !props.disabled && !props.readonly}
            maxlength={rules.value.max}
          >
            {{
              'append-icon': () => (
                <button
                  type="button"
                  class="en-password__eye-btn"
                  aria-label={showPassword.value ? '隐藏密码' : '显示密码'}
                  onClick={(e: Event) => {
                    e.stopPropagation()
                    showPassword.value = !showPassword.value
                  }}
                >
                  {showPassword.value ? (
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              ),
            }}
          </VarInput>

          <div class={['en-password__strength', levelClass && `en-password__strength--${levelClass}`]}>
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                class={[
                  'en-password__bar',
                  strength.value >= step && 'en-password__bar--active',
                ]}
              />
            ))}
          </div>

          {showError.value && <div class="en-password__error">{errorMessage.value}</div>}
        </div>
      )
    }
  },
})

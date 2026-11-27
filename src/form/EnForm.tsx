import {
  computed,
  defineComponent,
  inject,
  nextTick,
  onMounted,
  reactive,
  ref,
  toRaw,
  watch,
} from 'vue'
import { Dialog, Form as VarForm, Skeleton as VarSkeleton, Snackbar } from '@varlet/ui'
import { cloneDeep, every, isEqual, isFunction, isObject, isString, pick } from 'lodash-es'
import { EMPTY_CONFIG, EN_CONFIG, useComponentConfig } from '../provider/config'
import { useTheme } from '../provider/useTheme'
import { useCache, useFetch, useFormFail, useFormFormat, useProcessStatusSuccess } from '../hooks'
import EnButton from '../button/EnButton'
import { uploaderDefaults } from '../uploader/config'
import { calcFormula, hasSelfReference } from './utils/formula-engine'
import { initItemDefaultValue } from './utils'
import { renderFormItem } from './FormItem'
import { formDefaults, formNamespace } from './config'
import { enFormProps } from './props'
import type { EnFieldVariant, EnFormItemConfig } from './types'
import './index.less'

/**
 * EnForm Schema 驱动表单组件（基于 Varlet Form）
 */
export default defineComponent({
  name: 'EnForm',
  props: enFormProps,
  emits: ['success'],
  setup(props, { expose, emit, slots }) {
    const cfg = useComponentConfig(formNamespace, formDefaults, props)
    const globalConfig = inject<Record<string, any>>(EN_CONFIG, EMPTY_CONFIG)
    const theme = useTheme()
    const resolvedFieldVariant = computed<EnFieldVariant>(
      () =>
        props.fieldVariant ??
        globalConfig?.form?.fieldVariant ??
        (theme.preset === 'soft' ? 'soft' : cfg.value.fieldVariant)
    )
    const uploaderConfig = computed(() => ({
      ...uploaderDefaults,
      ...globalConfig?.uploader,
    }))

    const formRef = ref<InstanceType<typeof VarForm> | null>(null)
    const submitFetcher = reactive({ loading: false })
    const isInitializing = ref(Boolean(props.fetchUrl))
    const submitForm = reactive<Record<string, any>>({})
    let submitFormBackup: Record<string, any> = {}
    const dataForInit = ref<any>(props.data)

    const formItems = computed<EnFormItemConfig[]>(() =>
      isFunction(props.form) ? props.form() : props.form || []
    )

    const computeAllFields = (items: EnFormItemConfig[], formData: Record<string, any>) => {
      items.forEach((item) => {
        if (item.type !== 'computed' || !item.formula) return
        try {
          if (hasSelfReference(item.formula, item.key)) {
            console.warn(`[EnForm] computed field "${item.key}" has self-reference, skipped`)
            return
          }
          const result = calcFormula(item.formula, formData)
          if (!(result && typeof result === 'object' && 'error' in result && result.error)) {
            formData[item.key] = result
          }
        } catch (err) {
          console.warn(`[EnForm] computed field "${item.key}" error:`, err)
        }
      })
    }

    const replaceSubmitForm = (nextObj: Record<string, any>) => {
      for (const key of Object.keys(submitForm)) {
        if (!(key in nextObj)) {
          delete submitForm[key]
        }
      }
      Object.assign(submitForm, nextObj)
    }

    const initFormData = (formData?: Record<string, any> | false | string) => {
      const existingData = formData && isObject(formData) ? cloneDeep(formData) : false
      const extracted: Record<string, any> = {}

      formItems.value.forEach((item) => {
        extracted[item.key] = initItemDefaultValue(item, existingData, submitForm, {
          uploaderConfig: uploaderConfig.value,
        })
      })

      const merged = existingData ? { ...existingData, ...extracted } : extracted
      computeAllFields(formItems.value, merged)
      replaceSubmitForm(merged)
      submitFormBackup = cloneDeep(merged)
    }

    const init = (data?: any) => {
      isInitializing.value = false
      initFormData(data || dataForInit.value || false)
    }

    watch(
      () => props.data,
      (nextVal) => {
        dataForInit.value = nextVal
        initFormData(nextVal || false)
      }
    )

    watch(
      submitForm,
      () => {
        computeAllFields(formItems.value, submitForm)
        if (props.cacheable) {
          useCache(props.cacheable, localStorage).set(toRaw(submitForm))
        }
      },
      { deep: true }
    )

    watch(formItems, () => {
      const mode = cfg.value.fillMode
      if (mode === 'init') {
        initFormData(dataForInit.value || false)
      } else if (isFunction(mode)) {
        mode({ submitForm, initForm: dataForInit.value })
      }
    })

    const fetchItem = () => {
      if (!props.fetchUrl) return
      isInitializing.value = true
      useFetch()
        .get(props.fetchUrl, { params: props.extraData })
        .then((res) => {
          useProcessStatusSuccess(res, () => {
            let processed = res
            if (isFunction(cfg.value.afterFetched)) {
              processed = cfg.value.afterFetched(res)
            }
            dataForInit.value = processed
            nextTick(() => {
              initFormData(processed)
            })
          })
        })
        .finally(() => {
          isInitializing.value = false
        })
    }

    onMounted(() => {
      const autoLoad = cfg.value.autoLoad
      if (autoLoad && props.fetchUrl) {
        let shouldAuto = true
        if (isObject(autoLoad) && !Array.isArray(autoLoad)) {
          shouldAuto = every(Object.values(pick(props.extraData, Object.keys(autoLoad))))
        } else if (Array.isArray(autoLoad)) {
          shouldAuto = every(autoLoad, (k) => Boolean(props.extraData?.[k]))
        } else if (isString(autoLoad)) {
          shouldAuto = Boolean(props.extraData?.[autoLoad])
        }
        if (shouldAuto) {
          fetchItem()
          return
        }
      }

      if (props.cacheable) {
        const cachedData = useCache(props.cacheable, localStorage).get()
        if (cachedData) {
          Dialog({
            message: '存在未提交的数据，是否恢复？',
            confirmButtonText: '恢复',
            cancelButtonText: '忽略',
          }).then((action) => {
            if (action === 'confirm') {
              init(cachedData)
            } else {
              useCache(props.cacheable, localStorage).remove()
              init()
            }
          })
          return
        }
      }

      init()
    })

    const validate = async (): Promise<boolean> => {
      const valid = await formRef.value?.validate()
      return Boolean(valid)
    }

    const submit = async () => {
      const raw = toRaw(submitForm)
      computeAllFields(formItems.value, raw)
      await nextTick()

      const valid = await validate()
      if (!valid) {
        Snackbar.error('请检查填写项')
        return
      }

      if (props.submitConfirmText) {
        const action = await Dialog({ message: props.submitConfirmText })
        if (action !== 'confirm') return
      }

      let formPayload: Record<string, any> = cloneDeep(toRaw(submitForm))
      const itemsWithBeforeSubmit = formItems.value
        .map((item) => (item.match ? { ...item, ...item.match(formPayload) } : item))
        .filter((item) => isFunction(item.beforeSubmit))

      for (const item of itemsWithBeforeSubmit) {
        formPayload[item.key] = await item.beforeSubmit!({
          value: formPayload[item.key],
          submitForm: formPayload,
        })
      }

      formPayload = useFormFormat(formPayload, cfg.value.format || {})

      if (isFunction(props.beforeSubmit)) {
        const hooked = await props.beforeSubmit({
          formatForm: formPayload,
          originalForm: toRaw(submitForm),
        })
        if (hooked === false) return
        if (hooked && isObject(hooked)) {
          formPayload = hooked
        }
      }

      if (!props.submitUrl) {
        emit('success', formPayload)
        return
      }

      try {
        const res = await useFetch(submitFetcher).post(props.submitUrl, formPayload)
        submitFormBackup = cloneDeep(toRaw(submitForm))
        if (props.cacheable) {
          useCache(props.cacheable, localStorage).remove()
        }
        if (isFunction(props.afterSubmit)) {
          props.afterSubmit(res)
        } else {
          useProcessStatusSuccess(res, () => {
            Snackbar.success(`${cfg.value.submitButtonText}成功`)
            emit('success', res)
          })
        }
      } catch (err) {
        useFormFail(err)
      }
    }

    const getFormStandalone = () => cloneDeep(toRaw(submitForm))
    const getFormRealtime = () => submitForm
    const getField = (key: string) => cloneDeep(submitForm[key])
    const setForm = (fields: Record<string, any>) => {
      Object.keys(fields).forEach((key) => {
        submitForm[key] = fields[key]
      })
    }
    const isDirty = () => !isEqual(toRaw(submitForm), submitFormBackup)
    const reset = (formData?: Record<string, any>) => {
      initFormData(formData || false)
      nextTick(() => formRef.value?.resetValidation())
    }

    expose({
      getFormStandalone,
      getFormRealtime,
      getField,
      setForm,
      isDirty,
      reset,
      validate,
      submit,
    })

    return () => {
      const c = cfg.value
      const showActions = !c.readonly && (Boolean(props.submitUrl) || Boolean(props.beforeSubmit) || c.closable)

      return (
        <div class={['en-form', { 'en-form--inset': c.inset, 'en-form--fixed': c.fixed }]}>
          {props.title && <div class="en-form__title">{props.title}</div>}

          <VarSkeleton loading={isInitializing.value} rows={5}>
            <VarForm
              ref={formRef}
              disabled={c.disabled}
              readonly={c.readonly}
              {...c.formProps}
            >
              <div class="en-form__items">
                {formItems.value.map((item) =>
                  renderFormItem(item, submitForm, {
                    readonly: c.readonly,
                    disabled: c.disabled,
                    fieldVariant: resolvedFieldVariant.value,
                    helpMode: c.helpMode,
                    dividerProps: props.dividerProps,
                    slots,
                  })
                )}
              </div>

              {slots.footer?.({ submit, reset })}

              {showActions && (
                <div class={['en-form__actions', { 'en-form__actions--fixed': c.fixed }]}>
                  {c.closable && (
                    <EnButton
                      type="default"
                      block={!props.submitUrl}
                      buttonProps={{ elevation: false }}
                      onClick={() => props.close?.()}
                    >
                      {c.cancelButtonText}
                    </EnButton>
                  )}
                  <EnButton
                    type="primary"
                    fetcher={submitFetcher}
                    disabled={props.submitDisabled || c.disabled}
                    buttonProps={{ elevation: false }}
                    onClick={submit}
                  >
                    {c.submitButtonText}
                  </EnButton>
                </div>
              )}
            </VarForm>
          </VarSkeleton>
        </div>
      )
    }
  },
})

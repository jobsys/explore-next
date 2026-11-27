import { Divider as VarDivider } from '@varlet/ui'
import { isBoolean, isFunction, merge, pick } from 'lodash-es'
import type { VNodeChild } from 'vue'
import EnField from './EnField'
import EnSelect from './EnSelect'
import EnDate from './EnDate'
import EnDatetime from './EnDatetime'
import EnTime from './EnTime'
import EnSwitch from './EnSwitch'
import EnRadio from './EnRadio'
import EnCheckbox from './EnCheckbox'
import EnRate from './EnRate'
import EnSlider from './EnSlider'
import EnFieldUploader from './EnFieldUploader'
import EnCascader from './EnCascader'
import EnAddress from './EnAddress'
import EnMatrixRadio from './EnMatrixRadio'
import EnMatrixScale from './EnMatrixScale'
import EnMatrixCheckbox from './EnMatrixCheckbox'
import type { EnFormItemConfig } from './types'

const PICKER_TYPES = new Set(['select', 'date', 'datetime', 'time', 'address', 'cascade'])

export function renderFormItem(
  item: EnFormItemConfig,
  submitForm: Record<string, any>,
  ctx: {
    readonly?: boolean
    disabled?: boolean
    fieldVariant?: string
    helpMode?: 'tooltip' | 'inline' | 'bottom'
    dividerProps?: Record<string, any>
    slots: Record<string, any>
  }
): VNodeChild {
  const type = item.type ? item.type.toLowerCase() : 'input'
  const isPicker = PICKER_TYPES.has(type)

  if ((isFunction(item.hidden) && item.hidden(submitForm)) || (isBoolean(item.hidden) && item.hidden)) {
    return null
  }

  if (type === 'computed') {
    return null
  }

  if (type === 'slot' && ctx.slots[item.key]) {
    return ctx.slots[item.key]({ submitForm, item })
  }

  if (item.match) {
    const matched = { ...item, ...item.match(submitForm), match: undefined }
    return renderFormItem(matched, submitForm, ctx)
  }

  const required = isFunction(item.required) ? item.required(submitForm) : Boolean(item.required)
  const disabled = isFunction(item.disabled)
    ? item.disabled(submitForm)
    : Boolean(item.disabled ?? ctx.disabled)
  const readonly = Boolean(item.readonly ?? ctx.readonly)

  const commonProps = {
    label: item.title,
    placeholder: item.placeholder || (isPicker ? `请选择${item.title}` : `请填写${item.title}`),
    help: isFunction(item.help) ? item.help(submitForm) : item.help,
    helpMode: item.helpMode || ctx.helpMode || 'tooltip',
    append: isFunction(item.append) ? item.append(submitForm) : item.append,
    required: readonly || disabled ? false : required,
    disabled,
    readonly,
    variant: ctx.fieldVariant,
    rules: item.rules || [],
    fieldProps: item.fieldProps || {},
  }
  const fieldOnlyProps = item.isLink !== undefined ? { isLink: item.isLink } : {}

  const extraProps = merge(
    pick(item, ['options', 'defaultProps', 'rows', 'level']),
    item.exProps || {}
  )
  const itemSlots = item.defaultSlots || {}

  let node: VNodeChild = null

  if (item.customRender) {
    node = item.customRender({ submitForm, item })
    if (!node) return null
  } else {
    switch (type) {
      case 'select':
        node = (
          <EnSelect
            key={item.key}
            modelValue={submitForm[item.key]}
            onUpdate:modelValue={(v: any) => (submitForm[item.key] = v)}
            {...extraProps}
            {...commonProps}
          >
            {itemSlots}
          </EnSelect>
        )
        break
      case 'date':
        node = (
          <EnDate
            key={item.key}
            modelValue={submitForm[item.key]}
            onUpdate:modelValue={(v: any) => (submitForm[item.key] = v)}
            {...extraProps}
            {...commonProps}
          >
            {itemSlots}
          </EnDate>
        )
        break
      case 'datetime':
        node = (
          <EnDatetime
            key={item.key}
            modelValue={submitForm[item.key]}
            onUpdate:modelValue={(v: any) => (submitForm[item.key] = v)}
            {...extraProps}
            {...commonProps}
          >
            {itemSlots}
          </EnDatetime>
        )
        break
      case 'time':
        node = (
          <EnTime
            key={item.key}
            modelValue={submitForm[item.key]}
            onUpdate:modelValue={(v: any) => (submitForm[item.key] = v)}
            {...extraProps}
            {...commonProps}
          >
            {itemSlots}
          </EnTime>
        )
        break
      case 'switch':
        node = (
          <EnSwitch
            key={item.key}
            modelValue={submitForm[item.key]}
            onUpdate:modelValue={(v: any) => (submitForm[item.key] = v)}
            {...extraProps}
            {...commonProps}
          />
        )
        break
      case 'radio':
        node = (
          <EnRadio
            key={item.key}
            modelValue={submitForm[item.key]}
            onUpdate:modelValue={(v: any) => (submitForm[item.key] = v)}
            {...extraProps}
            {...commonProps}
          />
        )
        break
      case 'checkbox':
        node = (
          <EnCheckbox
            key={item.key}
            modelValue={submitForm[item.key]}
            onUpdate:modelValue={(v: any) => (submitForm[item.key] = v)}
            {...extraProps}
            {...commonProps}
          />
        )
        break
      case 'address':
        node = (
          <EnAddress
            key={item.key}
            modelValue={submitForm[item.key]}
            onUpdate:modelValue={(v: any) => (submitForm[item.key] = v)}
            {...extraProps}
            {...commonProps}
          >
            {itemSlots}
          </EnAddress>
        )
        break
      case 'cascade':
        node = (
          <EnCascader
            key={item.key}
            modelValue={submitForm[item.key]}
            onUpdate:modelValue={(v: any) => (submitForm[item.key] = v)}
            {...extraProps}
            {...commonProps}
          >
            {itemSlots}
          </EnCascader>
        )
        break
      case 'rate':
        node = (
          <EnRate
            key={item.key}
            modelValue={submitForm[item.key]}
            onUpdate:modelValue={(v: any) => (submitForm[item.key] = v)}
            {...extraProps}
            {...commonProps}
          />
        )
        break
      case 'slider':
        node = (
          <EnSlider
            key={item.key}
            modelValue={submitForm[item.key]}
            onUpdate:modelValue={(v: any) => (submitForm[item.key] = v)}
            {...extraProps}
            {...commonProps}
          />
        )
        break
      case 'uploader':
        node = (
          <EnFieldUploader
            key={item.key}
            modelValue={submitForm[item.key]}
            onUpdate:modelValue={(v: any) => (submitForm[item.key] = v)}
            {...extraProps}
            {...commonProps}
          />
        )
        break
      case 'matrix-radio':
        node = (
          <EnMatrixRadio
            key={item.key}
            modelValue={submitForm[item.key]}
            onUpdate:modelValue={(v: any) => (submitForm[item.key] = v)}
            {...extraProps}
            {...commonProps}
          />
        )
        break
      case 'matrix-scale':
        node = (
          <EnMatrixScale
            key={item.key}
            modelValue={submitForm[item.key]}
            onUpdate:modelValue={(v: any) => (submitForm[item.key] = v)}
            {...extraProps}
            {...commonProps}
          />
        )
        break
      case 'matrix-checkbox':
        node = (
          <EnMatrixCheckbox
            key={item.key}
            modelValue={submitForm[item.key]}
            onUpdate:modelValue={(v: any) => (submitForm[item.key] = v)}
            {...extraProps}
            {...commonProps}
          />
        )
        break
      case 'number':
      case 'textarea':
      case 'password':
      case 'tel':
      case 'email':
        node = (
          <EnField
            key={item.key}
            modelValue={submitForm[item.key]}
            onUpdate:modelValue={(v: any) => (submitForm[item.key] = v)}
            type={type}
            {...extraProps}
            {...commonProps}
            {...fieldOnlyProps}
          >
            {itemSlots}
          </EnField>
        )
        break
      default:
        node = (
          <EnField
            key={item.key}
            modelValue={submitForm[item.key]}
            onUpdate:modelValue={(v: any) => (submitForm[item.key] = v)}
            {...extraProps}
            {...commonProps}
            {...fieldOnlyProps}
          >
            {itemSlots}
          </EnField>
        )
        break
    }
  }

  if (!item.break) {
    return node
  }

  return (
    <>
      <VarDivider
        class="en-form__divider"
        description={typeof item.break === 'string' ? item.break : undefined}
        {...ctx.dividerProps}
      />
      {node}
    </>
  )
}

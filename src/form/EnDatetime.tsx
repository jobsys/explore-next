import { computed, defineComponent, ref, watch, type PropType } from 'vue'
import {
  DatePicker as VarDatePicker,
  Tab as VarTab,
  Tabs as VarTabs,
  TabsItems as VarTabsItems,
  TabItem as VarTabItem,
  TimePicker as VarTimePicker,
} from '@varlet/ui'
import dayjs, { isDayjs } from 'dayjs'
import EnField from './EnField'
import PickerPopup from './PickerPopup'
import type { EnFieldVariant, EnFormRule } from './types'

export default defineComponent({
  name: 'EnDatetime',
  props: {
    modelValue: { type: [String, Object] as PropType<any>, default: null },
    format: { type: String, default: 'YYYY-MM-DD HH:mm' },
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
    const activeTab = ref<'date' | 'time'>('date')
    const draftDate = ref(dayjs().format('YYYY-MM-DD'))
    const draftTime = ref(dayjs().format('HH:mm'))

    watch(
      () => [show.value, props.modelValue],
      () => {
        const d = props.modelValue
          ? isDayjs(props.modelValue)
            ? props.modelValue
            : dayjs(props.modelValue)
          : dayjs()
        const valid = d.isValid() ? d : dayjs()
        draftDate.value = valid.format('YYYY-MM-DD')
        draftTime.value = valid.format('HH:mm')
        if (show.value) activeTab.value = 'date'
      },
      { immediate: true }
    )

    const displayText = computed(() => {
      if (!props.modelValue) return ''
      if (isDayjs(props.modelValue)) return props.modelValue.format(props.format)
      const d = dayjs(props.modelValue)
      return d.isValid() ? d.format(props.format) : String(props.modelValue)
    })

    const onOpen = () => {
      if (props.disabled || props.readonly) return
      show.value = true
    }

    const onConfirm = () => {
      const combined = dayjs(`${draftDate.value} ${draftTime.value}`, 'YYYY-MM-DD HH:mm')
      const formatted = combined.isValid()
        ? combined.format(props.format)
        : `${draftDate.value} ${draftTime.value}`
      emit('update:modelValue', formatted)
      emit('change', formatted)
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
          title={props.label || '选择日期时间'}
          onConfirm={onConfirm}
        >
          <VarTabs
            active={activeTab.value}
            onUpdate:active={(v: any) => (activeTab.value = v)}
            elevation={false}
          >
            <VarTab name="date">日期 ({draftDate.value})</VarTab>
            <VarTab name="time">时间 ({draftTime.value})</VarTab>
          </VarTabs>
          <VarTabsItems active={activeTab.value} onUpdate:active={(v: any) => (activeTab.value = v)}>
            <VarTabItem name="date">
              <VarDatePicker
                modelValue={draftDate.value}
                onUpdate:modelValue={(v: string | string[]) => {
                  draftDate.value = Array.isArray(v) ? v[0] : v
                  activeTab.value = 'time'
                }}
                elevation={false}
              />
            </VarTabItem>
            <VarTabItem name="time">
              <VarTimePicker
                modelValue={draftTime.value}
                onUpdate:modelValue={(v: string) => (draftTime.value = v)}
                format="24hr"
                elevation={false}
              />
            </VarTabItem>
          </VarTabsItems>
        </PickerPopup>
      </>
    )
  },
})

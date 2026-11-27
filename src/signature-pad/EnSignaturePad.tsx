import { computed, defineComponent, nextTick, ref, watch } from 'vue'
import {
  Checkbox as VarCheckbox,
  Icon as VarIcon,
  Popup as VarPopup,
  Signature as VarSignature,
  Snackbar,
} from '@varlet/ui'
import EnButton from '../button/EnButton'
import { useComponentConfig } from '../provider/config'
import { signaturePadDefaults, signaturePadNamespace } from './config'
import { signaturePadProps } from './props'
import './index.less'

export default defineComponent({
  name: 'EnSignaturePad',
  props: signaturePadProps,
  emits: ['update:show', 'save', 'clear', 'close'],
  setup(props, { emit, expose }) {
    const config = useComponentConfig(signaturePadNamespace, signaturePadDefaults, props)

    const innerShow = ref(false)
    const visible = computed({
      get: () => (props.show !== undefined ? props.show : innerShow.value),
      set: (val: boolean) => {
        innerShow.value = val
        emit('update:show', val)
      },
    })

    const agreed = ref(false)
    const hasSignature = ref(false)
    const signatureRef = ref<InstanceType<typeof VarSignature> | null>(null)

    const syncSignatureSize = () => {
      const el = signatureRef.value?.$el as HTMLElement | undefined
      const canvas = el?.querySelector('canvas') as HTMLCanvasElement | null
      if (
        el &&
        canvas &&
        el.offsetWidth > 0 &&
        el.offsetHeight > 0 &&
        (canvas.width !== el.offsetWidth || canvas.height !== el.offsetHeight)
      ) {
        window.dispatchEvent(new Event('resize'))
      }
    }

    watch(
      visible,
      (val) => {
        if (val) {
          agreed.value = false
          hasSignature.value = Boolean(props.preset) || !isEmpty()
          nextTick(() => {
            if (typeof requestAnimationFrame !== 'undefined') {
              requestAnimationFrame(syncSignatureSize)
            } else {
              syncSignatureSize()
            }
          })
        }
      },
      { immediate: true }
    )

    const open = () => {
      visible.value = true
    }

    const close = () => {
      visible.value = false
      emit('close')
    }

    const clear = () => {
      signatureRef.value?.reset()
      hasSignature.value = false
      emit('clear')
    }

    const isEmpty = () => {
      if (props.readonly) return !props.preset
      if (!signatureRef.value) return true
      return !signatureRef.value.confirm()
    }

    const getDataUrl = () => {
      if (props.readonly) return props.preset || ''
      if (!signatureRef.value) return ''
      return signatureRef.value.confirm() || ''
    }

    const save = () => {
      const cfg = config.value
      const dataUrl = getDataUrl()
      if (!dataUrl) {
        Snackbar.warning(cfg.emptyText)
        return
      }
      if (props.agreement && !agreed.value) {
        Snackbar.warning(cfg.agreementWarning)
        return
      }
      emit('save', dataUrl)
      close()
    }

    expose({
      open,
      close,
      clear,
      save,
      isEmpty,
      getDataUrl,
    })

    return () => {
      const cfg = config.value
      return (
        <VarPopup
          show={visible.value}
          onUpdate:show={(v: boolean) => (visible.value = v)}
          onOpened={syncSignatureSize}
          position="bottom"
          safeArea
          class="en-signature-pad__popup"
        >
          <div class="en-signature-pad">
            <div class="en-signature-pad__header">
              <span class="en-signature-pad__title">{cfg.title}</span>
              <button
                type="button"
                class="en-signature-pad__close"
                aria-label={cfg.closeText}
                onClick={close}
              >
                <VarIcon name="window-close" size={18} />
              </button>
            </div>

            <div
              class="en-signature-pad__canvas-container"
              style={{ height: `${cfg.canvasHeight}px` }}
            >
              {props.readonly ? (
                props.preset ? (
                  <img
                    src={props.preset}
                    alt={cfg.title}
                    class="en-signature-pad__preview"
                  />
                ) : null
              ) : (
                <VarSignature
                  ref={signatureRef}
                  class="en-signature-pad__signature"
                  strokeStyle={cfg.penColor}
                  style={{ '--signature-background-color': cfg.backgroundColor }}
                  {...cfg.signatureProps}
                  onStart={() => {
                    hasSignature.value = true
                    if (typeof cfg.signatureProps?.onStart === 'function') {
                      cfg.signatureProps.onStart()
                    }
                  }}
                />
              )}
              {!props.readonly && !hasSignature.value && (
                <span class="en-signature-pad__placeholder">请在此区域手写签名</span>
              )}
            </div>

            {props.agreement && !props.readonly && (
              <div class="en-signature-pad__agreement">
                <VarCheckbox
                  modelValue={agreed.value}
                  onUpdate:modelValue={(v: any) => (agreed.value = Boolean(v))}
                >
                  {props.agreement}
                </VarCheckbox>
              </div>
            )}

            <div class="en-signature-pad__actions">
              {props.readonly ? (
                <EnButton
                  type="default"
                  block
                  buttonProps={{ elevation: false }}
                  onClick={close}
                >
                  {cfg.closeText}
                </EnButton>
              ) : (
                <>
                  <EnButton
                    type="default"
                    block
                    buttonProps={{ elevation: false }}
                    onClick={clear}
                  >
                    {cfg.clearText}
                  </EnButton>
                  <EnButton
                    type="primary"
                    block
                    buttonProps={{ elevation: false }}
                    onClick={save}
                  >
                    {cfg.saveText}
                  </EnButton>
                </>
              )}
            </div>
          </div>
        </VarPopup>
      )
    }
  },
})

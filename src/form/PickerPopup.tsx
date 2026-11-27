import { defineComponent } from 'vue'
import { Button as VarButton, Popup as VarPopup } from '@varlet/ui'
import './picker-popup.less'

/**
 * PickerPopup：通用底部弹层包装器，提供可选确认/取消顶栏。
 */
export default defineComponent({
  name: 'EnPickerPopup',
  props: {
    show: { type: Boolean, default: false },
    title: { type: String, default: '' },
    showToolbar: { type: Boolean, default: true },
    confirmText: { type: String, default: '确定' },
    cancelText: { type: String, default: '取消' },
  },
  emits: ['update:show', 'confirm', 'cancel'],
  setup(props, { emit, slots }) {
    const close = () => emit('update:show', false)

    return () => (
      <VarPopup
        show={props.show}
        onUpdate:show={(v: boolean) => emit('update:show', v)}
        position="bottom"
        safeArea
        class="en-picker-popup"
      >
        {props.showToolbar && (
          <div class="en-picker-popup__toolbar">
            <VarButton
              text
              type="default"
              size="small"
              onClick={() => {
                emit('cancel')
                close()
              }}
            >
              {props.cancelText}
            </VarButton>
            <div class="en-picker-popup__title">{props.title}</div>
            <VarButton
              text
              type="primary"
              size="small"
              onClick={() => {
                emit('confirm')
              }}
            >
              {props.confirmText}
            </VarButton>
          </div>
        )}
        <div class="en-picker-popup__body">{slots.default?.()}</div>
      </VarPopup>
    )
  },
})

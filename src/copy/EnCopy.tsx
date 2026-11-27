import { defineComponent } from 'vue'
import { Snackbar } from '@varlet/ui'
import { useClipboard } from '@vueuse/core'
import { isFunction } from 'lodash-es'
import { useComponentConfig } from '../provider/config'
import { copyDefaults, copyNamespace } from './config'
import { copyProps } from './props'
import './index.less'

export default defineComponent({
  name: 'EnCopy',
  props: copyProps,
  emits: ['copied'],
  setup(props, { emit, slots }) {
    const config = useComponentConfig(copyNamespace, copyDefaults, props)
    const { copy } = useClipboard({ legacy: true })

    const onClick = async () => {
      if (!props.text) return
      const cfg = config.value
      if (cfg.copy && isFunction(cfg.copy)) {
        await cfg.copy(props.text)
      } else {
        await copy(props.text)
        Snackbar.success(cfg.successText)
      }
      emit('copied', props.text)
    }

    return () => {
      const cfg = config.value
      const content = slots.default
        ? slots.default({ text: props.text })
        : props.customRender
          ? props.customRender(props.text)
          : props.text

      return (
        <span class="en-copy" role="button" tabindex={0} onClick={onClick}>
          <span class="en-copy__text">{content}</span>
          {cfg.showIcon && (
            <span class="en-copy__icon" aria-hidden="true">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
            </span>
          )}
        </span>
      )
    }
  },
})

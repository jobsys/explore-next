import { defineComponent } from 'vue'
import { Button as VarButton } from '@varlet/ui'
import { useComponentConfig } from '../provider/config'
import { useTheme } from '../provider/useTheme'
import { buttonDefaults, buttonNamespace } from './config'
import { enButtonProps } from './props'
import './index.less'

/**
 * EnButton 按钮组件（基于 Varlet Button，支持 MD3 水波纹与 fetcher.loading 自动联动）
 */
export default defineComponent({
  name: 'EnButton',
  props: enButtonProps,
  emits: ['click'],
  setup(props, { emit, slots }) {
    const merged = useComponentConfig(buttonNamespace, buttonDefaults, props)
    const theme = useTheme()

    const onClick = (e: Event) => {
      emit('click', e)
    }

    const renderLabel = () => merged.value.text || slots.default?.()

    const renderContent = () => {
      const iconNode = slots.icon ? slots.icon() : props.icon
      if (iconNode && merged.value.iconPosition === 'left') {
        return [iconNode, renderLabel()]
      }
      if (iconNode && merged.value.iconPosition === 'right') {
        return [renderLabel(), iconNode]
      }
      return [renderLabel()]
    }

    return () => {
      const cfg = merged.value
      return (
        <VarButton
          class="en-button"
          loading={Boolean(props.fetcher?.loading)}
          type={cfg.type}
          size={cfg.size}
          disabled={cfg.disabled}
          round={cfg.round}
          block={cfg.block}
          elevation={theme.preset === 'soft' ? false : undefined}
          onClick={onClick}
          {...cfg.buttonProps}
        >
          {{
            default: () => renderContent(),
          }}
        </VarButton>
      )
    }
  },
})

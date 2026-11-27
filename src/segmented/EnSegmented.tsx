import {
  computed,
  defineComponent,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch,
  withDirectives,
} from 'vue'
import { Ripple } from '@varlet/ui'
import { useComponentConfig } from '../provider/config'
import { useTheme } from '../provider/useTheme'
import { segmentedDefaults, segmentedNamespace } from './config'
import { enSegmentedProps, type EnSegmentedOption } from './props'
import './index.less'

interface ThumbRect {
  left: number
  width: number
  visible: boolean
  animated: boolean
}

/**
 * EnSegmented 分段控制器组件（支持选中滑块与 Hover/Focus 穿行滑动动效）
 */
export default defineComponent({
  name: 'EnSegmented',
  props: enSegmentedProps,
  emits: ['update:modelValue', 'change'],
  setup(props, { emit, slots, expose }) {
    const merged = useComponentConfig(segmentedNamespace, segmentedDefaults, props)
    const theme = useTheme()

    const groupRef = ref<HTMLElement | null>(null)
    const itemRefs = ref<(HTMLButtonElement | null)[]>([])

    const activeThumb = reactive<ThumbRect>({
      left: 0,
      width: 0,
      visible: false,
      animated: false,
    })

    const hoverThumb = reactive<ThumbRect>({
      left: 0,
      width: 0,
      visible: false,
      animated: false,
    })

    const normalizedOptions = computed<EnSegmentedOption[]>(() =>
      (props.options || []).map((item) => {
        if (typeof item === 'string' || typeof item === 'number') {
          return {
            label: String(item),
            value: item,
          }
        }
        return item
      })
    )

    const activeIndex = computed(() =>
      normalizedOptions.value.findIndex((item) => item.value === props.modelValue)
    )

    const firstEnabledIndex = computed(() =>
      normalizedOptions.value.findIndex((item) => !item.disabled && !merged.value.disabled)
    )

    let hasMountedThumb = false
    let resizeObserver: ResizeObserver | null = null

    const setItemRef = (index: number) => (el: unknown) => {
      itemRefs.value[index] = (el as HTMLButtonElement | null) ?? null
    }

    const measureItem = (index: number) => {
      if (index < 0) return null
      const el = itemRefs.value[index]
      if (!el) return null
      return {
        left: el.offsetLeft,
        width: el.offsetWidth,
      }
    }

    const syncActiveThumb = (animated = true) => {
      const rect = measureItem(activeIndex.value)
      if (!rect) {
        activeThumb.visible = false
        return
      }
      if (hasMountedThumb && animated) {
        activeThumb.animated = true
      }
      activeThumb.left = rect.left
      activeThumb.width = rect.width
      activeThumb.visible = true
      if (!hasMountedThumb) {
        hasMountedThumb = true
        if (typeof requestAnimationFrame !== 'undefined') {
          requestAnimationFrame(() => {
            activeThumb.animated = true
          })
        } else {
          activeThumb.animated = true
        }
      }
    }

    const showHoverThumb = (index: number) => {
      const option = normalizedOptions.value[index]
      if (!option || option.disabled || merged.value.disabled) return
      const rect = measureItem(index)
      if (!rect) return

      if (!hoverThumb.visible) {
        // 首次进入轨道先定位再淡入，下一帧开启穿行过渡
        hoverThumb.animated = false
        hoverThumb.left = rect.left
        hoverThumb.width = rect.width
        hoverThumb.visible = true
        if (typeof requestAnimationFrame !== 'undefined') {
          requestAnimationFrame(() => {
            if (hoverThumb.visible) {
              hoverThumb.animated = true
            }
          })
        } else {
          hoverThumb.animated = true
        }
        return
      }

      hoverThumb.animated = true
      hoverThumb.left = rect.left
      hoverThumb.width = rect.width
    }

    const hideHoverThumb = () => {
      hoverThumb.visible = false
    }

    const selectOption = (option: EnSegmentedOption) => {
      if (merged.value.disabled || option.disabled) return
      if (option.value === props.modelValue) return
      emit('update:modelValue', option.value)
      emit('change', option.value)
    }

    const handlePointerEnter = (index: number) => {
      showHoverThumb(index)
    }

    const handlePointerDown = (index: number, e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        showHoverThumb(index)
      }
    }

    const handleFocus = (index: number) => {
      showHoverThumb(index)
    }

    const handleFocusOut = (e: FocusEvent) => {
      const nextTarget = e.relatedTarget as Node | null
      if (nextTarget && groupRef.value?.contains(nextTarget)) return
      hideHoverThumb()
    }

    const moveFocusAndSelect = (currentIndex: number, step: 1 | -1 | 'first' | 'last') => {
      const list = normalizedOptions.value
      if (!list.length || merged.value.disabled) return

      const enabledIndices = list
        .map((item, idx) => (item.disabled ? -1 : idx))
        .filter((idx) => idx >= 0)
      if (!enabledIndices.length) return

      let targetIndex = enabledIndices[0]
      if (step === 'last') {
        targetIndex = enabledIndices[enabledIndices.length - 1]
      } else if (step !== 'first') {
        const pos = enabledIndices.indexOf(currentIndex)
        const nextPos =
          pos === -1
            ? 0
            : (pos + step + enabledIndices.length) % enabledIndices.length
        targetIndex = enabledIndices[nextPos]
      }

      const targetEl = itemRefs.value[targetIndex]
      targetEl?.focus()
      selectOption(list[targetIndex])
    }

    const handleKeydown = (index: number, e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        moveFocusAndSelect(index, 1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        moveFocusAndSelect(index, -1)
      } else if (e.key === 'Home') {
        e.preventDefault()
        moveFocusAndSelect(index, 'first')
      } else if (e.key === 'End') {
        e.preventDefault()
        moveFocusAndSelect(index, 'last')
      }
    }

    watch(
      () => props.modelValue,
      () => {
        nextTick(() => syncActiveThumb(true))
      }
    )

    watch(
      [normalizedOptions, () => merged.value.block, () => merged.value.size],
      () => {
        itemRefs.value.length = normalizedOptions.value.length
        nextTick(() => syncActiveThumb(false))
      },
      { deep: true }
    )

    const observeResize = () => {
      if (typeof ResizeObserver === 'undefined') return
      resizeObserver?.disconnect()
      resizeObserver = new ResizeObserver(() => {
        syncActiveThumb(false)
      })
      if (groupRef.value) {
        resizeObserver.observe(groupRef.value)
      }
    }

    onMounted(() => {
      nextTick(() => {
        syncActiveThumb(false)
        observeResize()
      })
    })

    onBeforeUnmount(() => {
      resizeObserver?.disconnect()
      resizeObserver = null
    })

    expose({
      resize: () => syncActiveThumb(false),
    })

    return () => {
      const cfg = merged.value
      const options = normalizedOptions.value
      const isDark = theme.scheme === 'dark'

      return (
        <div
          class={[
            'en-segmented',
            `en-segmented--${cfg.size}`,
            `en-segmented--${cfg.shape}`,
            {
              'en-segmented--block': cfg.block,
              'en-segmented--disabled': cfg.disabled,
              'en-segmented--dark': isDark,
            },
          ]}
          role="radiogroup"
          aria-disabled={cfg.disabled || undefined}
          onPointerleave={hideHoverThumb}
          onFocusout={handleFocusOut}
        >
          <div ref={groupRef} class="en-segmented__group">
            <div
              class={[
                'en-segmented__hover-thumb',
                {
                  'is-visible': hoverThumb.visible,
                  'is-animated': hoverThumb.animated,
                },
              ]}
              aria-hidden="true"
              style={{
                width: `${hoverThumb.width}px`,
                transform: `translate3d(${hoverThumb.left}px, 0, 0)`,
              }}
            />
            <div
              class={[
                'en-segmented__thumb',
                {
                  'is-visible': activeThumb.visible,
                  'is-animated': activeThumb.animated,
                },
              ]}
              aria-hidden="true"
              style={{
                width: `${activeThumb.width}px`,
                transform: `translate3d(${activeThumb.left}px, 0, 0)`,
              }}
            />

            {options.map((option, index) => {
              const isActive = option.value === props.modelValue
              const isItemDisabled = Boolean(cfg.disabled || option.disabled)
              const tabIndex = isItemDisabled
                ? -1
                : activeIndex.value >= 0
                  ? isActive
                    ? 0
                    : -1
                  : index === firstEnabledIndex.value
                    ? 0
                    : -1

              const badgeNode =
                option.badge !== undefined && option.badge !== null ? (
                  slots.badge ? (
                    slots.badge({ option, active: isActive, index })
                  ) : (
                    <span
                      class={[
                        'en-segmented__badge',
                        { 'is-active': isActive },
                      ]}
                    >
                      {option.badge}
                    </span>
                  )
                ) : null

              const content = slots.label ? (
                slots.label({ option, active: isActive, index })
              ) : (
                <>
                  {option.icon && <span class="en-segmented__icon">{option.icon}</span>}
                  <span class="en-segmented__label">{option.label}</span>
                  {badgeNode}
                </>
              )

              const buttonNode = (
                <button
                  key={String(option.value)}
                  ref={setItemRef(index)}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  aria-disabled={isItemDisabled || undefined}
                  disabled={isItemDisabled}
                  tabindex={tabIndex}
                  class={[
                    'en-segmented__item',
                    {
                      'is-active': isActive,
                      'is-disabled': isItemDisabled,
                    },
                  ]}
                  onClick={() => selectOption(option)}
                  onPointerenter={() => handlePointerEnter(index)}
                  onPointerdown={(e: PointerEvent) => handlePointerDown(index, e)}
                  onFocus={() => handleFocus(index)}
                  onKeydown={(e: KeyboardEvent) => handleKeydown(index, e)}
                >
                  {content}
                </button>
              )

              if (cfg.ripple && !isItemDisabled) {
                return withDirectives(buttonNode, [[Ripple]])
              }

              return buttonNode
            })}
          </div>
        </div>
      )
    }
  },
})

import {
  computed,
  defineComponent,
  h,
  onErrorCaptured,
  ref,
  watch,
} from 'vue'
import {
  Icon as VarIcon,
  ImagePreview,
  Loading as VarLoading,
  Popup as VarPopup,
  Result as VarResult,
} from '@varlet/ui'
import { isPlainObject } from 'lodash-es'
import EnButton from '../button/EnButton'
import { mergeConfig, useComponentConfig } from '../provider/config'
import { filePreviewDefaults, filePreviewNamespace } from './config'
import { filePreviewProps } from './props'
import { getFileExtension, getPreviewKind, getPreviewSource } from './utils'
import './index.less'

export default defineComponent({
  name: 'EnFilePreview',
  props: filePreviewProps,
  emits: ['update:open', 'update:show', 'close'],
  setup(props, { emit, expose, slots }) {
    const config = useComponentConfig(filePreviewNamespace, filePreviewDefaults, props)

    const innerVisible = ref(false)
    const imperativeFile = ref<Record<string, any> | undefined>(undefined)
    const renderError = ref(false)
    const viewerRef = ref<any>(null)

    const visible = computed({
      get: () => {
        if (props.open !== undefined) return props.open
        if (props.show !== undefined) return props.show
        return innerVisible.value
      },
      set: (val: boolean) => {
        innerVisible.value = val
        emit('update:open', val)
        emit('update:show', val)
        if (!val) {
          emit('close')
        }
      },
    })

    const activeFile = computed(() => props.file || imperativeFile.value || {})

    const source = computed(() =>
      getPreviewSource(activeFile.value, {
        url: props.url,
        name: props.name,
        path: props.path,
      })
    )

    const extension = computed(() => getFileExtension(source.value))
    const kind = computed(() => getPreviewKind(extension.value))
    const rendererComponent = computed(() => config.value.renderer || null)
    const hasSource = computed(() => Boolean(source.value.url))
    const canUseViewer = computed(
      () => hasSource.value && Boolean(rendererComponent.value) && !renderError.value
    )

    const fileName = computed(() => {
      if (source.value.name) return source.value.name
      const target = source.value.path || source.value.url
      return target.split('?')[0].split('#')[0].split(/[\\/]/).pop() || '文件预览'
    })

    const viewerOptions = computed(() =>
      mergeConfig(
        {
          locale: 'zh-CN',
          toolbar: {
            position: 'bottom-right',
            print: false,
            exportHtml: false,
          },
          mobile: {
            enableTouch: true,
            fitMode: 'auto',
          },
        },
        isPlainObject(config.value.options) ? config.value.options : {}
      )
    )

    onErrorCaptured((error) => {
      console.error('[EnFilePreview] 渲染失败', error)
      renderError.value = true
      return false
    })

    watch(
      () => [visible.value, source.value.url, rendererComponent.value],
      () => {
        renderError.value = false
      }
    )

    const open = (file?: Record<string, any>) => {
      if (file) {
        imperativeFile.value = file
      }
      visible.value = true
    }

    const close = () => {
      visible.value = false
    }

    expose({
      open,
      close,
      getViewerRef: () => viewerRef.value,
    })

    const renderFallback = () => {
      const cfg = config.value
      return (
        <div class="en-file-preview__fallback">
          <VarResult
            type={renderError.value ? 'error' : 'info'}
            description={renderError.value ? cfg.failedText : cfg.unsupportedText}
          >
            {{
              footer: () =>
                hasSource.value ? (
                  <a
                    class="en-file-preview__download-link"
                    href={source.value.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <EnButton type="primary" size="small" buttonProps={{ elevation: false }}>
                      {cfg.downloadText}
                    </EnButton>
                  </a>
                ) : null,
            }}
          </VarResult>
        </div>
      )
    }

    const renderBody = () => {
      if (!visible.value) return null

      const cfg = config.value

      if (props.loading) {
        return (
          <div class="en-file-preview__loading">
            <VarLoading type="circle" size="large" />
            <span class="en-file-preview__loading-text">{cfg.loadingText}</span>
          </div>
        )
      }

      if (!hasSource.value) {
        return (
          <div class="en-file-preview__empty">
            <VarResult type="empty" description={cfg.emptyText} />
          </div>
        )
      }

      if (canUseViewer.value && rendererComponent.value) {
        return (
          <div class="en-file-preview__viewer">
            {h(rendererComponent.value as any, {
              ref: viewerRef,
              url: source.value.url,
              filename: fileName.value,
              options: viewerOptions.value,
            })}
          </div>
        )
      }

      if (kind.value === 'image') {
        return (
          <div
            class="en-file-preview__image"
            onClick={() => ImagePreview({ images: [source.value.url] })}
          >
            <img src={source.value.url} alt={fileName.value} />
          </div>
        )
      }

      return renderFallback()
    }

    return () => {
      const cfg = config.value
      const isFullscreen = cfg.fullscreen !== false

      return (
        <VarPopup
          show={visible.value}
          onUpdate:show={(v: boolean) => (visible.value = v)}
          position="bottom"
          safeArea
          class={[
            'en-file-preview__popup',
            isFullscreen && 'en-file-preview__popup--fullscreen',
          ]}
          {...cfg.popupProps}
        >
          <div class="en-file-preview">
            <div class="en-file-preview__header">
              <button
                type="button"
                class="en-file-preview__icon-btn"
                aria-label="关闭"
                onClick={close}
              >
                <VarIcon name="window-close" size={20} />
              </button>

              <div class="en-file-preview__title" title={fileName.value}>
                {fileName.value}
              </div>

              <div class="en-file-preview__header-right">
                {slots.extra?.()}
                {cfg.showDownload && hasSource.value && (
                  <a
                    class="en-file-preview__icon-btn"
                    href={source.value.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={cfg.downloadText}
                    title={cfg.downloadText}
                  >
                    <VarIcon name="download" size={20} />
                  </a>
                )}
              </div>
            </div>

            <div class="en-file-preview__body">{renderBody()}</div>
          </div>
        </VarPopup>
      )
    }
  },
})

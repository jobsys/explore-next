import { computed, defineComponent, inject, nextTick, onMounted, ref, toRaw, watch } from 'vue'
import { ImagePreview, Snackbar, Uploader as VarUploader, type VarFile } from '@varlet/ui'
import { isArray, isEqual, isFunction, map, pick, random } from 'lodash-es'
import { STATUS, useFetch, type UseFetchClient } from '../hooks'
import { EMPTY_CONFIG, EN_CONFIG, useComponentConfig } from '../provider/config'
import EnButton from '../button/EnButton'
import { getFileExtension, getPreviewKind } from '../file-preview/utils'
import { uploaderDefaults, uploaderNamespace } from './config'
import { enUploaderProps } from './props'
import './index.less'

interface InternalVarFile extends VarFile {
  _type?: 'file'
  _disk?: string
  _hasExternalId?: boolean
  [key: string]: any
}

/**
 * EnUploader 文件上传组件（基于 Varlet Uploader）
 */
export default defineComponent({
  name: 'EnUploader',
  props: enUploaderProps,
  emits: ['update:modelValue', 'success', 'change'],
  setup(props, { emit, slots }) {
    const globalConfig = inject<Record<string, any>>(EN_CONFIG, EMPTY_CONFIG)
    const cfg = useComponentConfig(uploaderNamespace, uploaderDefaults, props)
    const fileList = ref<InternalVarFile[]>([])
    const activeUploads = new WeakMap<object, UseFetchClient>()

    const idKey = computed(() => cfg.value.defaultFileItem.id || 'id')
    const urlKey = computed(() => cfg.value.defaultFileItem.url || 'url')
    const pathKey = computed(() => cfg.value.defaultFileItem.path || 'path')
    const nameKey = computed(() => cfg.value.defaultFileItem.name || 'name')
    const maxSizeBytes = computed(() => cfg.value.maxSize * 1024 * 1024)
    const isSingle = computed(() => cfg.value.maxNum === 1)

    const processFileList = (list: InternalVarFile[]) => {
      const keyMapValues = Object.values(cfg.value.defaultFileItem)
      const valid = list
        .filter(
          (item) =>
            item.state !== 'loading' &&
            item.state !== 'error' &&
            (item.state === 'success' || Boolean(item[pathKey.value]))
        )
        .map((item) => {
          const picked = pick(item, keyMapValues) as Record<string, any>
          if (!item._hasExternalId) {
            delete picked[idKey.value]
          }
          return {
            ...picked,
            _type: 'file' as const,
            _disk: cfg.value.disk,
          }
        })

      if (isSingle.value) {
        return (
          valid[0] || {
            [pathKey.value]: '',
            [urlKey.value]: '',
            _type: 'file',
          }
        )
      }
      return valid
    }

    const submitFile = () => {
      const processed = processFileList(fileList.value)
      emit('update:modelValue', processed)
      emit('change', processed)
    }

    const prepareFileList = (input?: Record<string, any> | Record<string, any>[]) => {
      if (!input) {
        fileList.value = []
        return
      }
      const arr = isArray(input) ? input : [input]
      const loadingFiles = fileList.value.filter((item) => item.state === 'loading')
      const nextFiles = arr
        .filter((item) => Boolean(item[urlKey.value] || item[pathKey.value]))
        .map((item) => ({
          id: random(1, 10000000),
          url: item[urlKey.value],
          cover: item[urlKey.value],
          name: item[nameKey.value],
          state: 'success' as const,
          _type: 'file' as const,
          _hasExternalId: item[idKey.value] !== undefined && item[idKey.value] !== null && item[idKey.value] !== '',
          ...item,
        }))

      fileList.value = arr.length > 0 && loadingFiles.length > 0 ? [...nextFiles, ...loadingFiles] : nextFiles

      const processed = processFileList(fileList.value)
      emit('update:modelValue', processed)
      emit('change', processed)
    }

    onMounted(() => prepareFileList(props.modelValue))

    watch(
      () => props.modelValue,
      (nextVal) => {
        if (!nextVal) {
          if (fileList.value.length) prepareFileList([])
          return
        }
        const arr = (isArray(nextVal) ? nextVal : [nextVal]).filter(
          (item) => Boolean(item[urlKey.value] || item[pathKey.value])
        )
        const completedFiles = fileList.value.filter(
          (item) => item.state !== 'loading' && item.state !== 'error'
        )
        const currentPaths = map(completedFiles, pathKey.value).sort()
        const nextPaths = map(arr, pathKey.value).sort()

        if (!isEqual(nextPaths, currentPaths) || !arr.every((item) => item._type === 'file')) {
          prepareFileList(arr)
        } else if (
          Object.prototype.toString.call(nextVal) === '[object Object]' &&
          !(nextVal as any)._type &&
          arr.length === 0
        ) {
          prepareFileList(nextVal)
        }
      }
    )

    const onOversize = () => {
      Snackbar.warning(`文件大小不能超过 ${cfg.value.maxSize}MB`)
    }

    const onRemove = (removedFile?: VarFile) => {
      if (removedFile) {
        const rawRemoved = toRaw(removedFile)
        activeUploads.get(rawRemoved)?.abort()
        activeUploads.delete(rawRemoved)
        fileList.value = fileList.value.filter((item) => toRaw(item) !== rawRemoved)
        submitFile()
      } else {
        nextTick(() => submitFile())
      }
    }

    const hasCustomPreview = computed(
      () => isFunction(props.preview) || isFunction(cfg.value.defaultPreview)
    )

    const onPreview = (varFile: VarFile) => {
      const target = varFile as InternalVarFile
      if (isFunction(props.preview)) {
        props.preview(target)
        return
      }
      if (isFunction(cfg.value.defaultPreview)) {
        const ext = getFileExtension({
          path: target[pathKey.value] || target.path,
          name: target[nameKey.value] || target.name,
          url: target[urlKey.value] || target.url,
        })
        if (getPreviewKind(ext) === 'image') {
          const images = fileList.value
            .filter((item) => {
              const itemExt = getFileExtension({
                path: item[pathKey.value] || item.path,
                name: item[nameKey.value] || item.name,
                url: item[urlKey.value] || item.url,
              })
              return getPreviewKind(itemExt) === 'image' && Boolean(item[urlKey.value] || item.url)
            })
            .map((item) => String(item[urlKey.value] || item.url))
          const currentUrl = String(target[urlKey.value] || target.url || '')
          const initialIndex = Math.max(0, images.indexOf(currentUrl))
          if (images.length) {
            ImagePreview({ images, current: images[initialIndex] })
            return
          }
        }
        cfg.value.defaultPreview(target)
      }
    }

    const onAfterRead = async (varFile: VarFile) => {
      const target = varFile as InternalVarFile
      const rawTarget = toRaw(target)
      target.state = 'loading'
      target.progress = 0

      const uploadUrl = props.action || cfg.value.uploadUrl
      if (!uploadUrl) {
        target.state = 'error'
        Snackbar.error('未配置上传地址')
        return
      }

      const formData = new FormData()
      Object.keys(props.extraData || {}).forEach((key) => {
        formData.append(key, props.extraData[key])
      })
      if (cfg.value.disk) {
        formData.append('_disk', cfg.value.disk)
      }
      if (target.file) {
        formData.append(cfg.value.name, target.file)
      }

      const fetcher = useFetch(undefined, globalConfig?.network?.client)
      activeUploads.set(rawTarget, fetcher)

      try {
        const res = await fetcher.post(uploadUrl, formData, {
          withCredentials: true,
          headers: cfg.value.headers,
        })

        if (!fileList.value.some((item) => toRaw(item) === rawTarget)) {
          return
        }

        let result = res?.result
        if (res?.status === STATUS.STATE_CODE_SUCCESS) {
          if (isFunction(props.afterUpload)) {
            result = props.afterUpload(res)
          }
          const picked = pick(result || {}, Object.values(cfg.value.defaultFileItem)) as Record<string, any>
          target._hasExternalId =
            picked[idKey.value] !== undefined && picked[idKey.value] !== null && picked[idKey.value] !== ''
          Object.assign(target, picked)
          target.url = target[urlKey.value]
          target.cover = target[urlKey.value]
          target.state = 'success'
          target.progress = 100
          submitFile()
          emit('success', { file: target, response: result })
        } else {
          target.state = 'error'
          Snackbar.error(typeof result === 'string' ? result : '上传失败')
        }
      } catch (err: any) {
        if (
          !fileList.value.some((item) => toRaw(item) === rawTarget) ||
          err?.code === 'ERR_CANCELED' ||
          err?.name === 'CanceledError' ||
          err?.name === 'AbortError'
        ) {
          return
        }
        console.error(err)
        target.state = 'error'
        Snackbar.error('上传失败')
      } finally {
        activeUploads.delete(rawTarget)
      }
    }

    return () => {
      const c = cfg.value
      return (
        <VarUploader
          class="en-uploader"
          modelValue={fileList.value}
          onUpdate:modelValue={(files: VarFile[]) => {
            fileList.value = files as InternalVarFile[]
          }}
          accept={c.accept}
          multiple={c.multiple}
          disabled={c.disabled}
          readonly={c.readonly}
          removable={!c.readonly && !c.disabled}
          maxlength={c.maxNum}
          maxsize={maxSizeBytes.value}
          onAfterRead={onAfterRead}
          onOversize={onOversize}
          onRemove={onRemove}
          preventDefaultPreview={hasCustomPreview.value}
          onPreview={hasCustomPreview.value ? onPreview : undefined}
          {...c.uploaderProps}
        >
          {{
            default:
              slots.default ||
              (c.type === 'text'
                ? () => (
                    <EnButton
                      type="primary"
                      size="small"
                      block={false}
                      disabled={c.disabled || c.readonly}
                      buttonProps={{ elevation: false }}
                    >
                      {c.uploadText}
                    </EnButton>
                  )
                : undefined),
          }}
        </VarUploader>
      )
    }
  },
})

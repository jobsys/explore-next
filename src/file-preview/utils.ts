const IMAGE_EXTENSIONS = new Set([
  'avif',
  'bmp',
  'gif',
  'heic',
  'heif',
  'ico',
  'jpeg',
  'jpg',
  'png',
  'svg',
  'tif',
  'tiff',
  'webp',
])

const DOCUMENT_EXTENSIONS = new Set([
  'csv',
  'doc',
  'docx',
  'dot',
  'odp',
  'ods',
  'odt',
  'ofd',
  'pdf',
  'pps',
  'ppsx',
  'ppt',
  'pptx',
  'rtf',
  'xls',
  'xlsx',
])

export type PreviewKind = 'image' | 'document' | 'other'

export interface PreviewSource {
  url: string
  name: string
  path: string
}

/**
 * 从 URL / path / 文件名中提取扩展名。
 * 兼容 /storage/a.docx、/api/download?path=private/a.docx&sign=...、a.pdf?token=... 等形式。
 */
function getExtensionFromValue(value?: unknown): string {
  if (!value) return ''

  let target = String(value)
  const pathParam = /[?&]path=([^&]+)/.exec(target)
  if (pathParam) {
    try {
      target = decodeURIComponent(pathParam[1])
    } catch {
      target = pathParam[1]
    }
  }

  const basename = target.split('?')[0].split('#')[0].split(/[\\/]/).pop() || ''
  const match = /\.([a-zA-Z0-9]+)$/.exec(basename)
  return match ? match[1].toLowerCase() : ''
}

/**
 * 依次从 path、文件名、URL 中取扩展名，避免签名 URL 丢后缀时误判。
 */
export function getFileExtension(source: Partial<PreviewSource> = {}): string {
  return (
    getExtensionFromValue(source.path) ||
    getExtensionFromValue(source.name) ||
    getExtensionFromValue(source.url)
  )
}

/**
 * 判断预览类型。
 */
export function getPreviewKind(extension?: string): PreviewKind {
  if (!extension) return 'other'
  const lower = extension.toLowerCase()
  if (IMAGE_EXTENSIONS.has(lower)) return 'image'
  if (DOCUMENT_EXTENSIONS.has(lower)) return 'document'
  return 'other'
}

/**
 * 统一文件数据的读取顺序，兼容上传组件返回的标准字段和业务自定义字段。
 */
export function getPreviewSource(
  file: Record<string, any> = {},
  props: Partial<PreviewSource> = {}
): PreviewSource {
  return {
    url: props.url || file?.url || file?.fileUrl || '',
    name: props.name || file?.name || file?.fileName || '',
    path: props.path || file?.path || file?.filePath || '',
  }
}

import { Themes, type ThemesToRemOptions, type ThemesToViewportOptions } from '@varlet/ui'

export type ThemePreset = 'md3' | 'md2' | 'soft'
export type ThemeScheme = 'light' | 'dark'
export type ThemeUnit = 'px' | 'viewport' | 'rem'

export interface ExploreThemeOptions {
  preset?: ThemePreset
  scheme?: ThemeScheme
  colorPrimary?: string
  unit?: ThemeUnit
  viewportOptions?: ThemesToViewportOptions
  remOptions?: ThemesToRemOptions
  vars?: Record<string, string>
}

export const DEFAULT_PRIMARY_COLOR = '#1ea69a'

function hexToRgb(hex: string): [number, number, number] | null {
  const cleaned = hex.trim().replace(/^#/, '')
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return null
  }
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned
  const num = parseInt(full, 16)
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255]
}

export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const d = max - min
  let h = 0
  const l = (max + min) / 2
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))

  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6
    else if (max === gn) h = (bn - rn) / d + 2
    else h = (rn - gn) / d + 4
    h *= 60
    if (h < 0) h += 360
  }

  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)]
}

const SOFT_VARLET_TOKENS: Record<string, string> = {
  '--button-border-radius': '14px',
  '--button-default-color': 'var(--en-surface-muted)',
  '--card-border-radius': '20px',
  '--card-background': 'var(--en-surface)',
  '--card-outline-color': 'transparent',
  '--chip-border-radius': '999px',
  '--chip-round-radius': '999px',
  '--dialog-border-radius': '24px',
  '--popup-content-background-color': 'var(--en-surface)',
  '--uploader-file-border-radius': '14px',
  '--uploader-action-background': 'var(--en-surface-muted)',
  '--uploader-file-name-background': 'var(--en-surface-muted)',
  '--uploader-file-cover-background': 'var(--en-surface-muted)',
  '--pagination-item-border-radius': '10px',
  '--pagination-item-background': 'var(--en-surface-muted)',
}

function getBaseVarletTheme(preset: ThemePreset, scheme: ThemeScheme): Record<string, string> {
  if (preset === 'md3') {
    return scheme === 'dark' ? { ...Themes.md3Dark } : { ...Themes.md3Light }
  }
  if (preset === 'soft') {
    const md3Base = scheme === 'dark' ? { ...Themes.md3Dark } : { ...Themes.md3Light }
    return {
      ...md3Base,
      ...SOFT_VARLET_TOKENS,
    }
  }
  return scheme === 'dark' ? { ...Themes.dark } : {}
}

function adaptBaseThemeUnit(
  baseVars: Record<string, string>,
  unit: ThemeUnit,
  viewportOptions?: ThemesToViewportOptions,
  remOptions?: ThemesToRemOptions
): Record<string, string> {
  if (unit === 'viewport') {
    return Themes.toViewport(baseVars, viewportOptions)
  }
  if (unit === 'rem') {
    return Themes.toRem(baseVars, remOptions)
  }
  return baseVars
}

/**
 * 生成 Varlet StyleProvider 所需的 CSS 变量映射及 --en-* 语义变量。
 */
export function createExploreThemeVars(options: ExploreThemeOptions = {}): Record<string, string> {
  const preset: ThemePreset = options.preset || 'md3'
  const scheme: ThemeScheme = options.scheme || 'light'
  const colorPrimary = options.colorPrimary || DEFAULT_PRIMARY_COLOR
  const unit: ThemeUnit = options.unit || 'px'

  const baseVars = adaptBaseThemeUnit(
    getBaseVarletTheme(preset, scheme),
    unit,
    options.viewportOptions,
    options.remOptions
  )
  const primaryTokens: Record<string, string> = {}

  const rgb = hexToRgb(colorPrimary)
  if (rgb) {
    const [h, s, l] = rgbToHsl(rgb[0], rgb[1], rgb[2])
    const hslStr = `${h}, ${s}%, ${l}%`
    const containerL = scheme === 'dark' ? Math.max(18, l - 16) : Math.min(93, l + 46)
    const onContainerL = scheme === 'dark' ? 92 : Math.max(12, l - 24)
    const containerHsl = `${h}, ${Math.min(100, s + 10)}%, ${containerL}%`
    const onContainerHsl = `${h}, ${s}%, ${onContainerL}%`

    primaryTokens['--hsl-primary'] = hslStr
    primaryTokens['--color-primary'] = `hsla(var(--hsl-primary), 1)`
    if (preset === 'md3' || preset === 'soft') {
      primaryTokens['--hsl-primary-container'] = containerHsl
      primaryTokens['--color-primary-container'] = `hsla(var(--hsl-primary-container), 1)`
      primaryTokens['--hsl-on-primary-container'] = onContainerHsl
      primaryTokens['--color-on-primary-container'] = `hsla(var(--hsl-on-primary-container), 1)`
    }
    primaryTokens['--en-primary'] = colorPrimary
    primaryTokens['--en-primary-container'] = `hsl(${containerHsl})`
    primaryTokens['--en-on-primary-container'] = `hsl(${onContainerHsl})`
  } else if (colorPrimary) {
    primaryTokens['--color-primary'] = colorPrimary
    primaryTokens['--en-primary'] = colorPrimary
  }

  const isSoft = preset === 'soft'
  const semanticTokens: Record<string, string> = {
    '--en-scheme': scheme,
    '--en-preset': preset,
    '--en-surface': isSoft
      ? scheme === 'dark'
        ? '#17171c'
        : '#ffffff'
      : scheme === 'dark'
        ? '#141218'
        : '#ffffff',
    '--en-surface-muted': isSoft
      ? scheme === 'dark'
        ? 'rgba(255, 255, 255, 0.07)'
        : 'rgba(15, 23, 42, 0.045)'
      : scheme === 'dark'
        ? '#1d1b20'
        : '#f5f7f7',
    '--en-text': scheme === 'dark' ? 'rgba(255, 255, 255, 0.88)' : 'rgba(0, 0, 0, 0.85)',
    '--en-text-secondary': scheme === 'dark' ? 'rgba(255, 255, 255, 0.6)' : '#6d6d6d',
    '--en-border-color': isSoft
      ? scheme === 'dark'
        ? 'rgba(255, 255, 255, 0.08)'
        : 'rgba(15, 23, 42, 0.06)'
      : scheme === 'dark'
        ? 'rgba(255, 255, 255, 0.14)'
        : '#ebedf0',
    ...(isSoft
      ? {
          '--en-field-soft-bg':
            scheme === 'dark' ? 'rgba(255, 255, 255, 0.07)' : 'rgba(15, 23, 42, 0.045)',
          '--en-field-soft-radius': '16px',
          '--en-form-inset-radius': '20px',
        }
      : {}),
  }

  return {
    ...baseVars,
    ...primaryTokens,
    ...semanticTokens,
    ...options.vars,
  }
}

export function applyRootThemeVariables(
  el: HTMLElement,
  vars: Record<string, string>,
  previousKeys: Set<string>
): void {
  for (const key of previousKeys) {
    if (!(key in vars)) {
      el.style.removeProperty(key)
      previousKeys.delete(key)
    }
  }

  for (const [key, value] of Object.entries(vars)) {
    el.style.setProperty(key, value)
    previousKeys.add(key)
  }
}

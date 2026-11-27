import { inject } from 'vue'
import { DEFAULT_PRIMARY_COLOR, type ThemePreset, type ThemeScheme, type ThemeUnit } from './theme'

export interface EnThemeContext {
  readonly preset: ThemePreset
  readonly scheme: ThemeScheme
  readonly colorPrimary: string
  readonly unit: ThemeUnit
  readonly vars: Record<string, string>
}

export const EN_THEME_CONTEXT = Symbol.for('jobsys-explore-next.theme')

const DEFAULT_THEME_CONTEXT: EnThemeContext = {
  preset: 'md3',
  scheme: 'light',
  colorPrimary: DEFAULT_PRIMARY_COLOR,
  unit: 'px',
  vars: {},
}

export function useTheme(): EnThemeContext {
  return inject<EnThemeContext>(EN_THEME_CONTEXT, DEFAULT_THEME_CONTEXT)
}

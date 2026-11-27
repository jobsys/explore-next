import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, nextTick, ref } from 'vue'
import {
  createExploreThemeVars,
  EnProvider,
  EnThemeProvider,
  mergeConfig,
  useComponentConfig,
  useTheme,
} from '../src/provider'

describe('mergeConfig & EnProvider', () => {
  it('recursively merges plain objects and ignores undefined', () => {
    const base = { a: 1, nested: { x: 10, y: 20 }, arr: [1, 2] }
    const next = mergeConfig(base, { a: undefined, nested: { y: 99 }, arr: [3] })
    expect(next).toEqual({ a: 1, nested: { x: 10, y: 99 }, arr: [3] })
    expect(base.nested.y).toBe(20)
  })

  it('resolves config in order: defaults < EnProvider < instance props (including false/0/"")', async () => {
    const defaults = { round: true, text: 'default', count: 5, nested: { a: 1, b: 2 } }

    const Probe = defineComponent({
      props: {
        round: { type: Boolean, default: undefined },
        text: { type: String, default: undefined },
        count: { type: Number, default: undefined },
        nested: { type: Object, default: undefined },
      },
      setup(props) {
        const cfg = useComponentConfig('probe', defaults, props)
        return () => <div data-cfg={JSON.stringify(cfg.value)} />
      },
    })

    const globalCfg = ref<Record<string, any>>({
      probe: { round: false, text: 'global', nested: { b: 20 } },
    })

    const wrapper = mount({
      setup() {
        return () => (
          <EnProvider config={globalCfg.value}>
            <Probe round={false} text="" count={0} nested={{ a: 10 }} />
          </EnProvider>
        )
      },
    })

    const readCfg = () => JSON.parse(wrapper.find('[data-cfg]').attributes('data-cfg')!)

    expect(readCfg()).toEqual({
      round: false,
      text: '',
      count: 0,
      nested: { a: 10, b: 20 },
    })

    globalCfg.value = { probe: { round: true, text: 'updated', count: 99 } }
    await nextTick()

    expect(readCfg().count).toBe(0)
    expect(readCfg().text).toBe('')
  })
})

describe('EnThemeProvider & useTheme', () => {
  it('syncs MD3 theme variables to :root and cleans up on unmount', async () => {
    const scheme = ref<'light' | 'dark'>('light')
    let capturedScheme = ''

    const Child = defineComponent({
      setup() {
        const theme = useTheme()
        capturedScheme = theme.scheme
        return () => <span>{theme.scheme}</span>
      },
    })

    const wrapper = mount({
      setup() {
        return () => (
          <EnThemeProvider scheme={scheme.value} colorPrimary="#1ea69a">
            <Child />
          </EnThemeProvider>
        )
      },
    })

    expect(capturedScheme).toBe('light')
    expect(document.documentElement.style.getPropertyValue('--en-primary')).toBe('#1ea69a')
    expect(document.documentElement.style.getPropertyValue('--en-scheme')).toBe('light')

    scheme.value = 'dark'
    await nextTick()
    expect(document.documentElement.style.getPropertyValue('--en-scheme')).toBe('dark')

    wrapper.unmount()
    expect(document.documentElement.style.getPropertyValue('--en-primary')).toBe('')
  }, 15000)

  it('converts runtime Varlet theme vars with unit="viewport" and unit="rem"', () => {
    const pxVars = createExploreThemeVars({ preset: 'md3', scheme: 'light' })
    const pxKey = Object.keys(pxVars).find(
      (k) => !k.startsWith('--en-') && /^\d+(\.\d+)?px$/.test(pxVars[k])
    )
    expect(pxKey).toBeDefined()

    const viewportVars = createExploreThemeVars({
      preset: 'md3',
      scheme: 'light',
      unit: 'viewport',
      viewportOptions: { viewportWidth: 375, viewportUnit: 'vw', unitPrecision: 4 },
      vars: { '--custom-fixed': '12px' },
    })
    expect(viewportVars[pxKey!]).toMatch(/vw$/)
    expect(viewportVars['--custom-fixed']).toBe('12px')

    const remVars = createExploreThemeVars({
      preset: 'md3',
      scheme: 'dark',
      unit: 'rem',
      remOptions: { rootFontSize: 37.5, unitPrecision: 4 },
    })
    expect(remVars[pxKey!]).toMatch(/rem$/)

    // md2 + light has empty baseVars ({}) and should not throw
    const md2LightRem = createExploreThemeVars({ preset: 'md2', scheme: 'light', unit: 'rem' })
    expect(md2LightRem['--en-preset']).toBe('md2')
  })

  it('provides unit on useTheme() and syncs converted rem vars to :root', () => {
    let capturedUnit = ''
    const Child = defineComponent({
      setup() {
        const theme = useTheme()
        capturedUnit = theme.unit
        return () => <span>{theme.unit}</span>
      },
    })

    const wrapper = mount({
      setup() {
        return () => (
          <EnThemeProvider unit="rem" remOptions={{ rootFontSize: 37.5 }}>
            <Child />
          </EnThemeProvider>
        )
      },
    })

    expect(capturedUnit).toBe('rem')
    const rootStyle = document.documentElement.style
    const hasRemVar = Array.from({ length: rootStyle.length }).some((_, i) =>
      rootStyle.getPropertyValue(rootStyle[i]).endsWith('rem')
    )
    expect(hasRemVar).toBe(true)

    wrapper.unmount()
  })

  it('supports global soft preset with light/dark tokens, unit conversion, and :root data-en-preset cleanup', async () => {
    const lightSoft = createExploreThemeVars({ preset: 'soft', scheme: 'light', colorPrimary: '#1ea69a' })
    expect(lightSoft['--en-preset']).toBe('soft')
    expect(lightSoft['--button-border-radius']).toBe('14px')
    expect(lightSoft['--card-border-radius']).toBe('20px')
    expect(lightSoft['--en-field-soft-radius']).toBe('16px')
    expect(lightSoft['--color-primary-container']).toBeDefined()

    const darkSoft = createExploreThemeVars({ preset: 'soft', scheme: 'dark' })
    expect(darkSoft['--en-scheme']).toBe('dark')
    expect(darkSoft['--en-surface']).toBe('#17171c')

    const remSoft = createExploreThemeVars({
      preset: 'soft',
      scheme: 'light',
      unit: 'rem',
      remOptions: { rootFontSize: 37.5, unitPrecision: 4 },
    })
    expect(remSoft['--button-border-radius']).toMatch(/rem$/)

    const wrapper = mount({
      setup() {
        return () => (
          <EnThemeProvider preset="soft" scheme="light">
            <span>soft</span>
          </EnThemeProvider>
        )
      },
    })

    expect(document.documentElement.getAttribute('data-en-preset')).toBe('soft')
    expect(document.documentElement.getAttribute('data-en-scheme')).toBe('light')
    expect(wrapper.find('.en-theme-provider--soft').exists()).toBe(true)

    wrapper.unmount()
    expect(document.documentElement.getAttribute('data-en-preset')).toBeNull()
    expect(document.documentElement.getAttribute('data-en-scheme')).toBeNull()
  })
})

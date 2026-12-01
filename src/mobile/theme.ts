import type { CSSProperties } from 'react'
import { theme } from 'antd'
import type { ThemeConfig } from 'antd'

export type MobilePlatform = 'android' | 'ios'

export interface MobilePalette {
  bg: string
  surface: string
  surfaceHigh: string
  fill: string
  text: string
  textSecondary: string
  textTertiary: string
  separator: string
  primary: string
  primaryFill: string
  primaryContainer: string
  onPrimaryContainer: string
  indicator: string
  bar: string
}

// Light palettes follow iOS system colors and the Material 3 tonal scheme from the FinSoft blue.
// Dark palettes reuse the FinSoft near-black navy scale (#050811 / #0a0e19 / #151b2d) used by the web app.
const palettes: Record<MobilePlatform, Record<'light' | 'dark', MobilePalette>> = {
  ios: {
    light: {
      bg: '#f2f2f7',
      surface: '#ffffff',
      surfaceHigh: '#ffffff',
      fill: 'rgba(118, 118, 128, 0.12)',
      text: '#000000',
      textSecondary: 'rgba(60, 60, 67, 0.6)',
      textTertiary: 'rgba(60, 60, 67, 0.3)',
      separator: 'rgba(60, 60, 67, 0.2)',
      primary: '#2563eb',
      primaryFill: '#2563eb',
      primaryContainer: 'rgba(37, 99, 235, 0.12)',
      onPrimaryContainer: '#1d4ed8',
      indicator: 'rgba(37, 99, 235, 0.12)',
      bar: 'rgba(249, 249, 249, 0.92)',
    },
    dark: {
      bg: '#050811',
      surface: '#0f1526',
      surfaceHigh: '#151b2d',
      fill: 'rgba(120, 140, 200, 0.16)',
      text: '#eaf0ff',
      textSecondary: '#8e94a3',
      textTertiary: '#575d6e',
      separator: 'rgba(120, 140, 200, 0.18)',
      primary: '#4d8dff',
      primaryFill: '#1967ff',
      primaryContainer: 'rgba(25, 103, 255, 0.2)',
      onPrimaryContainer: '#8db6ff',
      indicator: 'rgba(25, 103, 255, 0.2)',
      bar: 'rgba(10, 14, 25, 0.9)',
    },
  },
  android: {
    light: {
      bg: '#f9f9ff',
      surface: '#ffffff',
      surfaceHigh: '#e7e8ee',
      fill: '#ededf4',
      text: '#1a1b20',
      textSecondary: '#44464f',
      textTertiary: '#75777f',
      separator: '#c5c6d0',
      primary: '#2563eb',
      primaryFill: '#2563eb',
      primaryContainer: '#dbe1ff',
      onPrimaryContainer: '#00174b',
      indicator: '#dbe1ff',
      bar: '#ededf4',
    },
    dark: {
      bg: '#050811',
      surface: '#0a0e19',
      surfaceHigh: '#151b2d',
      fill: '#0f1526',
      text: '#e2e5f0',
      textSecondary: '#c4c6d0',
      textTertiary: '#8e94a3',
      separator: '#26304a',
      primary: '#8db6ff',
      primaryFill: '#1967ff',
      primaryContainer: '#1a2c5c',
      onPrimaryContainer: '#dbe1ff',
      indicator: '#22304f',
      bar: '#0a0e19',
    },
  },
}

export const mobilePalette = (platform: MobilePlatform, dark: boolean) => palettes[platform][dark ? 'dark' : 'light']

export const paletteVars = (palette: MobilePalette): CSSProperties => Object.fromEntries(
  Object.entries(palette).map(([key, value]) => [`--fsm-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`, value]),
) as CSSProperties

const fontFamilies: Record<MobilePlatform, string> = {
  ios: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif",
  android: "Roboto, 'Google Sans', 'Noto Sans', system-ui, sans-serif",
}

export function mobileThemeConfig(platform: MobilePlatform, dark: boolean): ThemeConfig {
  const palette = mobilePalette(platform, dark)
  const ios = platform === 'ios'
  const fieldTokens = ios ? { borderRadius: 10, controlHeight: 44 } : { borderRadius: 4, controlHeight: 52 }

  return {
    algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: palette.primaryFill,
      colorLink: palette.primary,
      colorInfo: '#0ea5e9',
      colorSuccess: '#10b981',
      colorWarning: '#f59e0b',
      colorError: ios ? '#ff3b30' : '#ba1a1a',
      colorBgLayout: palette.bg,
      colorBgContainer: palette.surface,
      colorBgElevated: palette.surfaceHigh,
      colorText: palette.text,
      colorTextSecondary: palette.textSecondary,
      colorTextDescription: palette.textSecondary,
      colorTextTertiary: palette.textTertiary,
      colorBorder: palette.separator,
      colorBorderSecondary: palette.separator,
      fontFamily: fontFamilies[platform],
      fontSize: 16,
      borderRadius: ios ? 10 : 12,
      controlHeight: 44,
      motionDurationMid: '0.25s',
    },
    components: {
      Button: ios
        ? { borderRadius: 12, controlHeight: 44, controlHeightLG: 50, fontWeight: 600, primaryShadow: 'none', defaultShadow: 'none', dangerShadow: 'none' }
        : { borderRadius: 20, borderRadiusLG: 24, controlHeight: 40, controlHeightLG: 48, fontWeight: 500, primaryShadow: 'none', defaultShadow: 'none', dangerShadow: 'none' },
      Input: fieldTokens,
      InputNumber: fieldTokens,
      Select: fieldTokens,
      DatePicker: fieldTokens,
      Card: { borderRadiusLG: ios ? 12 : 16 },
      Drawer: { colorBgElevated: palette.bg },
      Modal: { borderRadiusLG: ios ? 14 : 28, contentBg: palette.surfaceHigh, headerBg: palette.surfaceHigh },
      Segmented: ios
        ? { trackBg: palette.fill, itemSelectedBg: dark ? '#2c3550' : '#ffffff', borderRadius: 9, borderRadiusSM: 7, controlHeight: 32 }
        : { trackBg: 'transparent', itemSelectedBg: palette.indicator, itemSelectedColor: palette.onPrimaryContainer, borderRadius: 20, borderRadiusSM: 18, controlHeight: 40 },
      Switch: ios
        ? { colorPrimary: '#34c759', colorPrimaryHover: '#30b350', trackHeight: 31, trackMinWidth: 51, handleSize: 27 }
        : { trackHeight: 32, trackMinWidth: 52, handleSize: 24 },
      Tabs: { inkBarColor: palette.primary, itemSelectedColor: palette.primary, itemActiveColor: palette.primary, itemHoverColor: palette.primary, itemColor: palette.textSecondary, horizontalItemGutter: 0, titleFontSize: 14 },
      Tag: { borderRadiusSM: ios ? 6 : 8 },
      Message: { contentBg: dark ? '#1c2338' : ios ? 'rgba(30, 30, 32, 0.92)' : '#2f3036', colorText: '#f2f2f7', colorTextHeading: '#f2f2f7' },
    },
  }
}

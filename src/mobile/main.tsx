import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Capacitor } from '@capacitor/core'
import { MobileApp } from './MobileApp'
import type { MobilePlatform } from './theme'
import { usePrefersDark } from './usePrefersDark'

// Entry for the Capacitor (App Store / Google Play) build. `?platform=ios|android` previews a platform in a browser.
const requestedPlatform = new URLSearchParams(window.location.search).get('platform')
const runtimePlatform = Capacitor.getPlatform()
const platform: MobilePlatform = runtimePlatform === 'ios' || runtimePlatform === 'android'
  ? runtimePlatform
  : requestedPlatform === 'ios' || requestedPlatform === 'android'
    ? requestedPlatform
    : /iPhone|iPad|iPod/.test(navigator.userAgent) ? 'ios' : 'android'

document.documentElement.classList.add('fsm-native')
document.documentElement.lang = 'az'

export function NativeRoot() {
  const systemDark = usePrefersDark()
  return <MobileApp platform={platform} systemDark={systemDark} native />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NativeRoot />
  </StrictMode>,
)

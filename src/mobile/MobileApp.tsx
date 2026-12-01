import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AccountBookOutlined, AppstoreOutlined, UserOutlined, UserSwitchOutlined } from '@ant-design/icons'
import { ConfigProvider, message, Modal } from 'antd'
import type { MessageInstance } from 'antd/es/message/interface'
import azAZ from 'antd/locale/az_AZ'
import { SystemBars, SystemBarsStyle } from '@capacitor/core'
import { App as CapacitorApp } from '@capacitor/app'
import { MobileContext, PickerContext, TabContext } from './MobileContext'
import type { BackEntry, MobileContextValue, PickerRequest } from './MobileContext'
import { MobileTabBar } from './MobileChrome'
import { PickerSheet } from './MobileFields'
import type { PickerState } from './MobileFields'
import { haptics } from './feedback'
import { mobilePalette, mobileThemeConfig, paletteVars } from './theme'
import type { MobilePlatform } from './theme'
import { CounterpartiesScreen } from './screens/CounterpartiesScreen'
import { PaymentsScreen } from './screens/PaymentsScreen'
import { NomenclatureScreen } from './screens/NomenclatureScreen'
import { ProfileScreen } from './screens/ProfileScreen'
import type { Appearance } from './screens/ProfileScreen'
import './mobile.css'

type TabKey = 'counterparties' | 'payments' | 'nomenclature' | 'profile'

const tabs: Array<{ key: TabKey; label: string; icon: ReactNode }> = [
  { key: 'counterparties', label: 'Kontragentlər', icon: <UserSwitchOutlined /> },
  { key: 'payments', label: 'Daxilolmalar', icon: <AccountBookOutlined /> },
  { key: 'nomenclature', label: 'Nomenklatura', icon: <AppstoreOutlined /> },
  { key: 'profile', label: 'Profil', icon: <UserOutlined /> },
]

export interface MobileAppProps {
  platform: MobilePlatform
  systemDark: boolean
  native?: boolean
  onDarkChange?: (dark: boolean) => void
}

export function MobileApp({ platform, systemDark, native = false, onDarkChange }: MobileAppProps) {
  const [appearance, setAppearance] = useState<Appearance>('system')
  const dark = appearance === 'system' ? systemDark : appearance === 'dark'
  const rootRef = useRef<HTMLDivElement>(null)
  const getRoot = useCallback(() => rootRef.current ?? document.body, [])
  const themeConfig = useMemo(() => mobileThemeConfig(platform, dark), [platform, dark])

  useEffect(() => {
    onDarkChange?.(dark)
  }, [dark, onDarkChange])

  return (
    <ConfigProvider locale={azAZ} theme={themeConfig} getPopupContainer={getRoot}>
      <div
        ref={rootRef}
        className={`fs-mobile is-${platform}${dark ? ' is-dark' : ''}${native ? ' is-native' : ' is-preview'}`}
        style={paletteVars(mobilePalette(platform, dark))}
      >
        <MobileShell platform={platform} dark={dark} native={native} getRoot={getRoot} appearance={appearance} onAppearanceChange={setAppearance} />
      </div>
    </ConfigProvider>
  )
}

interface MobileShellProps {
  platform: MobilePlatform
  dark: boolean
  native: boolean
  getRoot: () => HTMLElement
  appearance: Appearance
  onAppearanceChange: (value: Appearance) => void
}

function MobileShell({ platform, dark, native, getRoot, appearance, onAppearanceChange }: MobileShellProps) {
  const [messageApi, messageHolder] = message.useMessage({ getContainer: getRoot, maxCount: 2 })
  const [modalApi, modalHolder] = Modal.useModal()
  const [tab, setTab] = useState<TabKey>('counterparties')
  const [reselect, setReselect] = useState<Record<TabKey, number>>({ counterparties: 0, payments: 0, nomenclature: 0, profile: 0 })
  const [picker, setPicker] = useState<PickerState | null>(null)
  const [language, setLanguage] = useState('AZ')
  const tabRef = useRef(tab)
  const backEntries = useRef<BackEntry[]>([])
  const tabHosts = useRef<Partial<Record<TabKey, HTMLElement | null>>>({})

  useEffect(() => {
    tabRef.current = tab
  }, [tab])

  const selectTab = (key: TabKey) => {
    if (key === tab) setReselect((current) => ({ ...current, [key]: current[key] + 1 }))
    else setTab(key)
  }

  const openPicker = useCallback((request: PickerRequest) => setPicker({ id: Date.now(), open: true, request }), [])

  const registerBack = useCallback((entry: BackEntry) => {
    backEntries.current.push(entry)
    return () => {
      backEntries.current = backEntries.current.filter((item) => item !== entry)
    }
  }, [])

  // Android system back closes the top layer, then returns to the first tab, then leaves the app in the background.
  useEffect(() => {
    if (!native || platform !== 'android') return undefined
    const listener = CapacitorApp.addListener('backButton', () => {
      const top = backEntries.current.reduce<BackEntry | undefined>((latest, entry) => (!latest || entry.openedAt > latest.openedAt ? entry : latest), undefined)
      if (top) top.handler()
      else if (tabRef.current !== 'counterparties') setTab('counterparties')
      else void CapacitorApp.minimizeApp()
    })
    return () => {
      void listener.then((handle) => handle.remove())
    }
  }, [native, platform])

  useEffect(() => {
    if (native) void SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light })
  }, [dark, native])

  // Success and error feedback also gives a haptic tap in the installed app.
  const feedbackMessage = useMemo<MessageInstance>(() => ({
    ...messageApi,
    success: (...args: Parameters<MessageInstance['success']>) => {
      haptics.success()
      return messageApi.success(...args)
    },
    error: (...args: Parameters<MessageInstance['error']>) => {
      haptics.error()
      return messageApi.error(...args)
    },
  }), [messageApi])

  const context = useMemo<MobileContextValue>(() => ({
    platform,
    native,
    message: feedbackMessage,
    modal: modalApi,
    overlayHost: getRoot,
    registerBack,
  }), [feedbackMessage, getRoot, modalApi, native, platform, registerBack])

  const hostGetters = useMemo(() => Object.fromEntries(tabs.map(({ key }) => [key, () => tabHosts.current[key] ?? getRoot()])) as Record<TabKey, () => HTMLElement>, [getRoot])

  const screens: Record<TabKey, ReactNode> = {
    counterparties: <CounterpartiesScreen />,
    payments: <PaymentsScreen />,
    nomenclature: <NomenclatureScreen />,
    profile: <ProfileScreen appearance={appearance} onAppearanceChange={onAppearanceChange} language={language} onLanguageChange={setLanguage} />,
  }

  return (
    <MobileContext.Provider value={context}>
      <PickerContext.Provider value={openPicker}>
        <div className="fsm-tabs">
          {tabs.map(({ key, label }) => (
            <section key={key} className="fsm-tab-panel" hidden={tab !== key} aria-label={label} ref={(element) => { tabHosts.current[key] = element }}>
              <TabPanelContext active={tab === key} host={hostGetters[key]} reselect={reselect[key]}>{screens[key]}</TabPanelContext>
            </section>
          ))}
        </div>
        <MobileTabBar items={tabs} active={tab} onChange={selectTab} />
        {picker && (
          <PickerSheet
            key={picker.id}
            state={picker}
            onClose={() => setPicker((current) => (current ? { ...current, open: false } : current))}
            afterClose={() => setPicker((current) => (current && !current.open ? null : current))}
          />
        )}
      </PickerContext.Provider>
      {messageHolder}
      {modalHolder}
    </MobileContext.Provider>
  )
}

function TabPanelContext({ active, host, reselect, children }: { active: boolean; host: () => HTMLElement; reselect: number; children: ReactNode }) {
  const value = useMemo(() => ({ active, host, reselect }), [active, host, reselect])
  return <TabContext.Provider value={value}>{children}</TabContext.Provider>
}

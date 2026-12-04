import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import {
  AccountBookOutlined,
  AndroidOutlined,
  AppleOutlined,
  ApartmentOutlined,
  AppstoreOutlined,
  BranchesOutlined,
  CloseOutlined,
  ColumnHeightOutlined,
  DownOutlined,
  FileTextOutlined,
  GlobalOutlined,
  InboxOutlined,
  LockOutlined,
  MenuOutlined,
  MobileOutlined,
  NodeIndexOutlined,
  PartitionOutlined,
  SwapOutlined,
  UserSwitchOutlined,
  BgColorsOutlined,
  MoonOutlined,
  SunOutlined,
  UserOutlined,
} from '@ant-design/icons'
import {
  Avatar,
  Button,
  ConfigProvider,
  Drawer,
  Dropdown,
  Empty,
  Flex,
  Grid,
  Layout,
  Menu,
  Space,
  Spin,
  theme,
  Tooltip,
  Typography,
} from 'antd'
import type { MenuProps } from 'antd'
import azAZ from 'antd/locale/az_AZ'
import { CounterpartiesPage } from './CounterpartiesPage'
import { BankAccountsPage } from './BankAccountsPage'
import { NomenclaturePage } from './NomenclaturePage'
import { BRAND, LOGO_PARTS } from '../finsoft-intro/logoParts'
import { DockDropZones, DockGrip, DockPin } from './components/NavigationDock'
import { useNavigationDock } from './components/useNavigationDock'

// The mobile app preview is loaded on demand so it does not grow the web bundle.
const MobileAppPage = lazy(() => import('./MobileAppPage').then((module) => ({ default: module.MobileAppPage })))

const { Header, Content, Sider } = Layout
const { Title, Text } = Typography

const lockedLabel = (label: string) => (
  <span className="sidebar-locked-label">
    <span>{label}</span>
    <LockOutlined aria-hidden="true" />
  </span>
)

type SidebarStyle = 'light' | 'dark' | 'indigo'
type PaletteStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10

// Links and the `blue` preset palette share the brand blue so primary actions, links and blue tags match.
const brandSeedTokens = {
  colorPrimary: '#2563eb',
  colorLink: '#2563eb',
  blue: '#2563eb',
  colorInfo: '#0ea5e9',
  colorSuccess: '#10b981',
  colorWarning: '#f59e0b',
  colorError: '#f43f5e',
}

// Seed overrides such as colorPrimary are ignored after the dark algorithm, so the dark brand blue is applied in finsoftDarkAlgorithm.
const darkBrandTokens = {
  colorPrimary: '#1967ff',
  colorPrimaryHover: '#3b80ff',
  colorPrimaryActive: '#1458e0',
  colorPrimaryText: '#4d8dff',
  colorPrimaryTextHover: '#8db6ff',
  colorPrimaryTextActive: '#1967ff',
  colorLink: '#4d8dff',
  colorLinkHover: '#8db6ff',
  colorLinkActive: '#1967ff',
}

// Dark surfaces follow a three-step navy scale: page #050811, cards #0a0e19, inner surfaces #151b2d.
// Neutral surfaces are set directly: a tinted colorBgBase makes the dark algorithm produce saturated borders.
const darkThemeTokens = {
  colorBgLayout: '#050811',
  colorBgContainer: '#0a0e19',
  colorBgElevated: '#111729',
  colorBgSpotlight: '#26304a',
  colorBorder: '#26304a',
  colorBorderSecondary: '#151b2d',
  colorText: '#eaf0ff',
  colorTextSecondary: '#8e94a3',
  colorTextTertiary: '#6d717f',
  colorTextQuaternary: '#575d6e',
  colorFill: 'rgba(120, 140, 200, 0.22)',
  colorFillSecondary: 'rgba(120, 140, 200, 0.16)',
  colorFillTertiary: 'rgba(120, 140, 200, 0.1)',
  colorFillQuaternary: 'rgba(120, 140, 200, 0.06)',
}

const darkInnerSurface = '#151b2d'

const presetColorNames = ['blue', 'purple', 'cyan', 'green', 'magenta', 'pink', 'red', 'orange', 'yellow', 'volcano', 'geekblue', 'lime', 'gold'] as const
const statusColorNames = ['Success', 'Warning', 'Error', 'Info'] as const

const hexChannels = (hex: string) => [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16))

const tintDarkSurface = (color: string, weight: number) => {
  const surface = hexChannels(darkThemeTokens.colorBgContainer)
  return `#${hexChannels(color).map((channel, index) => Math.round(surface[index] + (channel - surface[index]) * weight).toString(16).padStart(2, '0')).join('')}`
}

// Ant Design's dark palettes blend into near-black, which washes out tinted backgrounds, tags and icons.
// They are rebuilt from the light palette: soft tints over the real dark surface, brighter steps for icons and text.
const buildDarkColorTokens = () => {
  const light = theme.getDesignToken({ token: brandSeedTokens })
  const presetTokens = presetColorNames.flatMap((name) => {
    const step = (index: PaletteStep) => light[`${name}${index}` as const]
    const palette = [
      tintDarkSurface(step(6), 0.16),
      tintDarkSurface(step(6), 0.24),
      tintDarkSurface(step(6), 0.42),
      tintDarkSurface(step(5), 0.65),
      tintDarkSurface(step(5), 0.85),
      step(5),
      step(4),
      step(3),
      step(2),
      step(1),
    ]
    return palette.flatMap((color, index) => [[`${name}${index + 1}`, color], [`${name}-${index + 1}`, color]])
  })
  const statusTokens = statusColorNames.flatMap((name) => {
    const base = light[`color${name}`]
    return [
      [`color${name}`, base],
      [`color${name}Bg`, tintDarkSurface(base, 0.16)],
      [`color${name}BgHover`, tintDarkSurface(base, 0.24)],
      [`color${name}Border`, tintDarkSurface(base, 0.42)],
      [`color${name}BorderHover`, tintDarkSurface(base, 0.6)],
      [`color${name}Text`, light[`color${name}TextHover`]],
      [`color${name}TextHover`, light[`color${name}BorderHover`]],
      [`color${name}TextActive`, base],
    ]
  })
  const primarySurfaceTokens = {
    colorPrimaryBg: tintDarkSurface(darkBrandTokens.colorPrimary, 0.16),
    colorPrimaryBgHover: tintDarkSurface(darkBrandTokens.colorPrimary, 0.24),
    colorPrimaryBorder: tintDarkSurface(darkBrandTokens.colorPrimary, 0.42),
    colorPrimaryBorderHover: tintDarkSurface(darkBrandTokens.colorPrimary, 0.6),
  }
  return { ...Object.fromEntries([...presetTokens, ...statusTokens]), ...darkBrandTokens, ...primarySurfaceTokens } as Record<string, string>
}

const darkColorTokens = buildDarkColorTokens()

// Seed colors such as colorSuccess cannot be overridden through `token`, so the palette is applied after the dark algorithm.
const finsoftDarkAlgorithm: typeof theme.darkAlgorithm = (seedToken, mapToken) => ({
  ...theme.darkAlgorithm(seedToken, mapToken),
  ...darkColorTokens,
})

const menuItems: MenuProps['items'] = [
  {
    type: 'group',
    label: 'BUSINESS & ORGANIZATION',
    children: [
      { key: 'counterparties', icon: <UserSwitchOutlined />, label: 'Counterparties' },
      { key: 'contracts', icon: <FileTextOutlined />, label: lockedLabel('Contracts'), disabled: true },
      { key: 'departments', icon: <ApartmentOutlined />, label: lockedLabel('Departments'), disabled: true },
      { key: 'branches', icon: <BranchesOutlined />, label: lockedLabel('Branches'), disabled: true },
    ],
  },
  { type: 'divider' },
  {
    type: 'group',
    label: 'BANK ACCOUNT',
    children: [
      {
        key: 'bank-accounts',
        icon: <AccountBookOutlined />,
        label: 'Bank Account',
        children: [
          { key: 'bank-inbound', label: 'Inbound payment' },
          { key: 'bank-outbound', label: lockedLabel('Outbound payment'), disabled: true },
          { key: 'bank-internal', label: lockedLabel('Internal Transfers'), disabled: true },
          { key: 'bank-loans', label: lockedLabel('Loans'), disabled: true },
          { key: 'bank-deposit', label: lockedLabel('Deposit'), disabled: true },
          { key: 'bank-conversion', label: lockedLabel('Currency Conversion'), disabled: true },
        ],
      },
    ],
  },
  { type: 'divider' },
  {
    type: 'group',
    label: 'PRODUCTS & INVENTORY',
    children: [
      { key: 'nomenclature', icon: <AppstoreOutlined />, label: 'Nomenclature' },
      {
        key: 'product-variants',
        icon: <NodeIndexOutlined />,
        label: lockedLabel('Product Variants'),
        disabled: true,
      },
      { key: 'units', icon: <ColumnHeightOutlined />, label: lockedLabel('Units of Measure'), disabled: true },
      { key: 'warehouses', icon: <InboxOutlined />, label: lockedLabel('Warehouses'), disabled: true },
      {
        key: 'bom',
        icon: <PartitionOutlined />,
        label: lockedLabel('BOM / Recipes'),
        disabled: true,
      },
    ],
  },
]

const horizontalItems: MenuProps['items'] = (menuItems ?? []).flatMap((item) => {
  if (item && 'type' in item && item.type === 'group') return item.children ?? []
  if (item && 'type' in item && item.type === 'divider') return []
  return [item]
})

const pageTitles: Record<string, string> = {
  counterparties: 'Kontragentlər',
  contracts: 'Müqavilələr',
  departments: 'Şöbələr',
  branches: 'Filiallar',
  'bank-inbound': 'Inbound payment',
  'bank-outbound': 'Outbound payment',
  'bank-internal': 'Internal Transfers',
  'bank-loans': 'Loans',
  'bank-deposit': 'Deposit',
  'bank-conversion': 'Currency Conversion',
  nomenclature: 'Nomenklatura',
  'product-variants': 'Məhsul variantları və atributları',
  units: 'Ölçü vahidləri',
  warehouses: 'Anbarlar',
  bom: 'Material siyahıları (BOM / Reseptlər)',
  'mobile-android': 'Mobil tətbiq · Android',
  'mobile-ios': 'Mobil tətbiq · iOS',
}

const pageIcons: Record<string, React.ReactNode> = {
  counterparties: <UserSwitchOutlined />,
  contracts: <FileTextOutlined />,
  departments: <ApartmentOutlined />,
  branches: <BranchesOutlined />,
  'bank-inbound': <AccountBookOutlined />,
  'bank-outbound': <AccountBookOutlined />,
  'bank-internal': <SwapOutlined />,
  'bank-loans': <AccountBookOutlined />,
  'bank-deposit': <AccountBookOutlined />,
  'bank-conversion': <AccountBookOutlined />,
  nomenclature: <AppstoreOutlined />,
  'product-variants': <NodeIndexOutlined />,
  units: <ColumnHeightOutlined />,
  warehouses: <InboxOutlined />,
  bom: <PartitionOutlined />,
  'mobile-android': <AndroidOutlined />,
  'mobile-ios': <AppleOutlined />,
}

interface NavigationMenuProps {
  selectedKey: string
  onSelect: (key: string) => void
  collapsed?: boolean
  horizontal?: boolean
}

function Brand() {
  return (
    <Flex className="brand" align="center" gap={12} role="img" aria-label="FinSoft">
      <svg className="brand-mark" viewBox="264 260 345 356" aria-hidden="true" focusable="false">
        <path fill="currentColor" d={LOGO_PARTS.navySymbol} />
        <path fill={BRAND.mint} d={LOGO_PARTS.mintSymbol} />
      </svg>
      <svg className="brand-name" viewBox="640 260 889 356" aria-hidden="true" focusable="false">
        <path fill="currentColor" fillRule="evenodd" d={LOGO_PARTS.wordmark} />
      </svg>
    </Flex>
  )
}

function NavigationMenu({ selectedKey, onSelect, collapsed = false, horizontal = false }: NavigationMenuProps) {
  return (
    <Menu
      className="navigation-menu"
      theme="dark"
      mode={horizontal ? 'horizontal' : 'inline'}
      inlineCollapsed={horizontal ? undefined : collapsed}
      defaultOpenKeys={horizontal ? undefined : ['bank-accounts']}
      items={horizontal ? horizontalItems : menuItems}
      selectedKeys={[selectedKey]}
      onClick={({ key }) => onSelect(key)}
    />
  )
}

export function App() {
  const screens = Grid.useBreakpoint()
  const isDesktop = screens.lg ?? false
  const [drawerOpen, setDrawerOpen] = useState(false)
  const navDock = useNavigationDock()
  const { dock, pinned, expanded } = navDock
  const verticalDock = dock === 'left' || dock === 'right'
  const [selectedKey, setSelectedKey] = useState('counterparties')
  const [sidebarStyle, setSidebarStyle] = useState<SidebarStyle>('light')
  const [language, setLanguage] = useState('AZ')
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 992px)')
    const closeMobileNavigation = () => {
      if (desktop.matches) setDrawerOpen(false)
    }
    desktop.addEventListener('change', closeMobileNavigation)
    return () => desktop.removeEventListener('change', closeMobileNavigation)
  }, [])

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotion = () => setReducedMotion(preference.matches)
    preference.addEventListener('change', updateMotion)
    return () => preference.removeEventListener('change', updateMotion)
  }, [])

  const pageTitle = useMemo(() => pageTitles[selectedKey], [selectedKey])
  const isDark = sidebarStyle === 'dark'

  // Drawers, dropdowns and popovers render in body portals, so theme-specific CSS is scoped from <html>.
  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = isDark ? 'dark' : 'light'
    root.style.colorScheme = isDark ? 'dark' : 'light'
  }, [isDark])

  const handleSelect = (key: string) => {
    setSelectedKey(key)
    setDrawerOpen(false)
  }

  const dockNavigation = verticalDock ? (
    <div className={`dock-slot dock-slot--${dock}${pinned ? ' is-pinned' : ''}`} {...navDock.hoverProps}>
      <Sider collapsed={!expanded} collapsedWidth={76} trigger={null} width={292} className="app-sider" theme="dark">
        <Flex className="dock-grip-row" justify="center"><DockGrip gripProps={navDock.gripProps} /></Flex>
        <Flex className="dock-brand-row" align="center" justify="space-between">
          <Brand />
          <DockPin pinned={pinned} togglePinned={navDock.togglePinned} />
        </Flex>
        <NavigationMenu selectedKey={selectedKey} onSelect={handleSelect} collapsed={!expanded} />
      </Sider>
    </div>
  ) : (
    <div className={`app-dockbar dock-bar--${dock}${expanded ? '' : ' is-compact'}`} {...navDock.hoverProps}>
      <DockGrip gripProps={navDock.gripProps} />
      <Brand />
      <NavigationMenu selectedKey={selectedKey} onSelect={handleSelect} horizontal />
      <DockPin pinned={pinned} togglePinned={navDock.togglePinned} />
    </div>
  )

  return (
    <ConfigProvider
      locale={azAZ}
      theme={{
        algorithm: isDark ? finsoftDarkAlgorithm : theme.defaultAlgorithm,
        token: {
          motion: !reducedMotion,
          ...brandSeedTokens,
          borderRadius: 10,
          fontFamily: "Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          ...(isDark ? darkThemeTokens : {}),
        },
        components: {
          Layout: {
            siderBg: isDark ? darkThemeTokens.colorBgContainer : sidebarStyle === 'indigo' ? '#3f46eb' : '#ffffff',
            headerBg: isDark ? darkThemeTokens.colorBgLayout : '#ffffff',
            bodyBg: isDark ? darkThemeTokens.colorBgLayout : '#f5f7fb',
          },
          Menu: {
            itemBorderRadius: 8,
            itemHeight: 42,
            itemMarginInline: 12,
            darkItemBg: 'transparent',
            darkSubMenuItemBg: 'transparent',
            darkPopupBg: sidebarStyle === 'indigo' ? '#0e2dff' : isDark ? darkThemeTokens.colorBgElevated : '#00071d',
            darkItemColor: 'rgb(255 255 255 / 88%)',
            darkGroupTitleColor: 'rgb(255 255 255 / 62%)',
          },
          // Dark drawers use the page color so their section cards read like page cards; fields use the filled inner surface.
          ...(isDark ? {
            Drawer: { colorBgElevated: darkThemeTokens.colorBgLayout },
            Input: { colorBgContainer: darkInnerSurface },
            InputNumber: { colorBgContainer: darkInnerSurface },
            Select: { colorBgContainer: darkInnerSurface },
            DatePicker: { colorBgContainer: darkInnerSurface },
          } : {}),
        },
      }}
    >
      <Layout className={`app-shell shell-${sidebarStyle}`} hasSider={isDesktop && verticalDock}>
        {isDesktop && (dock === 'left' || dock === 'top') && dockNavigation}

        <Layout>
          <Header className="app-header">
            <Flex align="center" justify="space-between" gap={16}>
              <Flex className="header-leading" align="center" gap={12}>
                {!isDesktop && (
                  <Tooltip title="Naviqasiya menyusunu aç">
                    <Button
                      type="text"
                      icon={<MenuOutlined />}
                      aria-label="Naviqasiya menyusunu aç"
                      aria-expanded={drawerOpen}
                      aria-controls="mobile-navigation"
                      onClick={() => setDrawerOpen(true)}
                    />
                  </Tooltip>
                )}
                <span className="header-title-icon">{pageIcons[selectedKey]}</span>
                <Title level={4} className="header-title">{pageTitle}</Title>
              </Flex>
              <Space className="header-actions" size={8}>
                <Dropdown
                  trigger={['click']}
                  menu={{
                    selectedKeys: selectedKey === 'mobile-android' || selectedKey === 'mobile-ios' ? [selectedKey] : [],
                    onClick: ({ key }) => handleSelect(key),
                    items: [
                      { key: 'mobile-android', icon: <AndroidOutlined />, label: 'Android versiya' },
                      { key: 'mobile-ios', icon: <AppleOutlined />, label: 'iOS versiya' },
                    ],
                  }}
                >
                  <Button icon={<MobileOutlined />}>Mobile App<DownOutlined /></Button>
                </Dropdown>
                <Dropdown
                  trigger={['click']}
                  menu={{
                    selectedKeys: [language],
                    onClick: ({ key }) => setLanguage(key),
                    items: [
                      { key: 'AZ', label: '🇦🇿 Azərbaycan dili' },
                      { key: 'EN', label: '🇬🇧 English' },
                      { key: 'RU', label: '🇷🇺 Русский' },
                    ],
                  }}
                >
                  <Button icon={<GlobalOutlined />}>{language}<DownOutlined /></Button>
                </Dropdown>
                <Dropdown
                  trigger={['click']}
                  menu={{
                    selectedKeys: [sidebarStyle],
                    onClick: ({ key }) => setSidebarStyle(key as SidebarStyle),
                    items: [
                      { key: 'light', icon: <SunOutlined />, label: 'İşıqlı' },
                      { key: 'dark', icon: <MoonOutlined />, label: 'Tünd' },
                      { key: 'indigo', icon: <BgColorsOutlined />, label: 'İndiqo' },
                    ],
                  }}
                >
                  <Tooltip title="Görünüşü dəyiş">
                    <Button
                      aria-label="Görünüşü dəyiş"
                      icon={sidebarStyle === 'light' ? <SunOutlined /> : sidebarStyle === 'dark' ? <MoonOutlined /> : <BgColorsOutlined />}
                    />
                  </Tooltip>
                </Dropdown>
                <Flex className="header-profile" align="center" gap={9}>
                  <Avatar className="profile-avatar" icon={<UserOutlined />} />
                  <div className="profile-copy">
                    <Text strong>Admin</Text>
                    <Text type="secondary">Administrator</Text>
                  </div>
                </Flex>
              </Space>
            </Flex>
          </Header>

          <Content className="app-content">
            {selectedKey === 'counterparties' ? (
              <CounterpartiesPage />
            ) : selectedKey.startsWith('bank-') ? (
              <BankAccountsPage workspace={selectedKey.replace('bank-', '') as 'inbound' | 'outbound' | 'internal' | 'loans' | 'deposit' | 'conversion'} />
            ) : selectedKey === 'nomenclature' ? (
              <NomenclaturePage />
            ) : selectedKey === 'mobile-android' || selectedKey === 'mobile-ios' ? (
              <Suspense fallback={<Flex justify="center" className="content-panel"><Spin size="large" /></Flex>}>
                <MobileAppPage platform={selectedKey === 'mobile-ios' ? 'ios' : 'android'} dark={isDark} />
              </Suspense>
            ) : (
              <section className="content-panel" aria-labelledby="page-title">
                <Flex vertical gap={8}>
                  <Text type="secondary">FinSoft / İş sahəsi</Text>
                  <Title id="page-title" level={2}>{pageTitle}</Title>
                  <Text type="secondary">Bu bölmə biznes məlumatlarınız və iş prosesləriniz üçün hazırdır.</Text>
                </Flex>
                <Empty className="content-empty" image={Empty.PRESENTED_IMAGE_SIMPLE} description="Hələ heç bir məlumat əlavə edilməyib" />
              </section>
            )}
          </Content>
        </Layout>

        {isDesktop && (dock === 'right' || dock === 'bottom') && dockNavigation}
        {isDesktop && <DockDropZones target={navDock.dragTarget} />}

        <Drawer
          rootClassName="navigation-drawer"
          placement="left"
          size="min(88vw, 320px)"
          open={!isDesktop && drawerOpen}
          onClose={() => setDrawerOpen(false)}
          afterOpenChange={(open) => { if (!open) setDrawerOpen(false) }}
          title={<Brand />}
          closable={{ placement: 'end', closeIcon: <CloseOutlined /> }}
          styles={{ body: { padding: '8px 0 24px' } }}
        >
          <nav id="mobile-navigation" aria-label="Əsas naviqasiya"><NavigationMenu selectedKey={selectedKey} onSelect={handleSelect} /></nav>
        </Drawer>
      </Layout>
    </ConfigProvider>
  )
}

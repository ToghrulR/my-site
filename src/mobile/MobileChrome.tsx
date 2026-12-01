import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode, TouchEvent as ReactTouchEvent, UIEvent } from 'react'
import { ArrowLeftOutlined, CloseOutlined, CopyOutlined, EditOutlined, ExclamationCircleFilled, LeftOutlined, RightOutlined, SearchOutlined } from '@ant-design/icons'
import { Button, Collapse, Drawer, Empty, Flex, Input, Segmented, Tabs, Tag, Typography } from 'antd'
import type { FormInstance } from 'antd'
import { LayerContext, TabContext, useBackHandler, useLayer, useMobile, useTabReselect } from './MobileContext'
import type { LayerContextValue } from './MobileContext'
import { copyText } from './feedback'

const { Text, Title } = Typography

export type RowTone = 'blue' | 'green' | 'purple' | 'orange' | 'cyan' | 'red' | 'gray'

export interface PrimaryAction {
  label: string
  icon: ReactNode
  onClick: () => void
}

interface MobileScreenProps {
  title: string
  largeTitle?: boolean
  onBack?: () => void
  backLabel?: string
  actions?: ReactNode
  primaryAction?: PrimaryAction
  toolbar?: ReactNode
  children: ReactNode
}

// iOS: navigation bar with large title that collapses on scroll, create action in the bar.
// Android: Material 3 top app bar that tints on scroll, create action as an extended FAB.
export function MobileScreen({ title, largeTitle = false, onBack, backLabel, actions, primaryAction, toolbar, children }: MobileScreenProps) {
  const { platform } = useMobile()
  const layer = useLayer()
  const scrollRef = useRef<HTMLDivElement>(null)
  const [scrolled, setScrolled] = useState(false)
  const ios = platform === 'ios'
  const onScroll = (event: UIEvent<HTMLDivElement>) => setScrolled(event.currentTarget.scrollTop > (ios && largeTitle ? 36 : 4))
  const showBarTitle = !ios || !largeTitle || scrolled

  // Tapping the active tab again scrolls its root list back to the top.
  useTabReselect(!layer, () => scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' }))

  const iosPrimary = ios && primaryAction
    ? <Button type="text" className="fsm-bar-icon" icon={primaryAction.icon} aria-label={primaryAction.label} onClick={primaryAction.onClick} />
    : null

  return (
    <div className={`fsm-screen${!ios && primaryAction ? ' has-fab' : ''}`}>
      {ios ? (
        <header className={`fsm-navbar${scrolled ? ' is-scrolled' : ''}`}>
          <div className="fsm-navbar-leading">
            {onBack && <Button type="link" className="fsm-nav-back" icon={<LeftOutlined />} onClick={onBack} aria-label={`Geri: ${backLabel ?? 'Geri'}`}>{backLabel ?? 'Geri'}</Button>}
          </div>
          {largeTitle
            ? <div className={`fsm-navbar-title${showBarTitle ? '' : ' is-hidden'}`} aria-hidden="true">{title}</div>
            : <Title level={1} className="fsm-navbar-title">{title}</Title>}
          <Flex className="fsm-navbar-trailing" align="center" justify="flex-end" gap={4}>{actions}{iosPrimary}</Flex>
        </header>
      ) : (
        <header className={`fsm-appbar${onBack ? ' has-back' : ''}${scrolled ? ' is-scrolled' : ''}`}>
          {onBack && <Button type="text" shape="circle" className="fsm-bar-icon" icon={<ArrowLeftOutlined />} onClick={onBack} aria-label="Geri" />}
          <Title level={1} className="fsm-appbar-title" ellipsis>{title}</Title>
          <Flex className="fsm-appbar-actions" align="center" gap={4}>{actions}</Flex>
        </header>
      )}
      <div ref={scrollRef} className="fsm-scroll" onScroll={onScroll}>
        {ios && largeTitle && <Title level={1} className="fsm-large-title">{title}</Title>}
        {toolbar && <Flex vertical gap={12} className="fsm-toolbar">{toolbar}</Flex>}
        <div className="fsm-content">{children}</div>
      </div>
      {!ios && primaryAction && (
        <Button type="primary" className={`fsm-fab${scrolled ? ' is-compact' : ''}`} icon={primaryAction.icon} onClick={primaryAction.onClick} aria-label={primaryAction.label}>
          <span className="fsm-fab-label">{primaryAction.label}</span>
        </Button>
      )}
    </div>
  )
}

export interface TabItem<K extends string> {
  key: K
  label: string
  icon: ReactNode
}

export function MobileTabBar<K extends string>({ items, active, onChange }: { items: TabItem<K>[]; active: K; onChange: (key: K) => void }) {
  return (
    <nav className="fsm-tabbar" aria-label="Əsas naviqasiya">
      {items.map((item) => (
        <button key={item.key} type="button" className={`fsm-tab-button${item.key === active ? ' is-active' : ''}`} aria-current={item.key === active ? 'page' : undefined} onClick={() => onChange(item.key)}>
          <span className="fsm-tab-icon" aria-hidden="true">{item.icon}</span>
          <span className="fsm-tab-label">{item.label}</span>
        </button>
      ))}
    </nav>
  )
}

type LayerKind = 'push' | 'sheet' | 'choice'

interface MobileLayerProps {
  open: boolean
  onClose: () => void
  kind: LayerKind
  label: string
  children: ReactNode
  afterClose?: () => void
}

const EDGE_SWIPE_WIDTH = 24

interface EdgeSwipe {
  startX: number
  startY: number
  dx: number
  tracking: boolean
  panel: HTMLElement
}

// iOS interactive back: a swipe that starts at the left edge drags the screen and pops it past a third of the width.
function useEdgeSwipeBack(onBack: () => void) {
  const swipe = useRef<EdgeSwipe | null>(null)
  const settle = (panel: HTMLElement, transform: string) => {
    panel.style.transition = 'transform 0.2s ease-out'
    panel.style.transform = transform
  }
  const finish = () => {
    const state = swipe.current
    swipe.current = null
    if (!state?.tracking) return
    if (state.dx > state.panel.offsetWidth / 3) {
      settle(state.panel, 'translateX(100%)')
      window.setTimeout(onBack, 200)
    } else {
      settle(state.panel, '')
    }
  }
  return {
    onTouchStart: (event: ReactTouchEvent<HTMLDivElement>) => {
      const panel = event.currentTarget.closest<HTMLElement>('.ant-drawer-content-wrapper')
      const touch = event.touches[0]
      if (!panel || touch.clientX - panel.getBoundingClientRect().left > EDGE_SWIPE_WIDTH) return
      swipe.current = { startX: touch.clientX, startY: touch.clientY, dx: 0, tracking: false, panel }
    },
    onTouchMove: (event: ReactTouchEvent<HTMLDivElement>) => {
      const state = swipe.current
      if (!state) return
      const touch = event.touches[0]
      const dx = touch.clientX - state.startX
      if (!state.tracking) {
        if (Math.abs(touch.clientY - state.startY) > Math.abs(dx)) {
          swipe.current = null
          return
        }
        if (dx < 10) return
        state.tracking = true
      }
      state.dx = Math.max(0, dx)
      state.panel.style.transition = 'none'
      state.panel.style.transform = `translateX(${state.dx}px)`
    },
    onTouchEnd: finish,
    onTouchCancel: finish,
  }
}

// Screens push from the right inside the current tab; sheets cover the whole app, as on iOS and Android.
export function MobileLayer({ open, onClose, kind, label, children, afterClose }: MobileLayerProps) {
  const { platform, overlayHost } = useMobile()
  const tab = useContext(TabContext)
  const push = kind === 'push'
  const onCloseRef = useRef(onClose)
  const guardRef = useRef<(() => boolean) | null>(null)

  useEffect(() => {
    onCloseRef.current = onClose
  })

  const layer = useMemo<LayerContextValue>(() => ({
    close: () => onCloseRef.current(),
    requestClose: () => {
      if (guardRef.current && !guardRef.current()) return
      onCloseRef.current()
    },
    setCloseGuard: (guard) => {
      guardRef.current = guard
    },
  }), [])

  useBackHandler(open, layer.requestClose, push ? tab?.active ?? true : true)
  // Tapping the active tab again pops pushed screens back to the tab root.
  useTabReselect(push && open, layer.close)
  const swipe = useEdgeSwipeBack(layer.requestClose)
  // iOS sheets start below the status bar so the screen behind stays visible, as with page sheets.
  const size = kind === 'choice' ? 'auto' : kind === 'sheet' && platform === 'ios' ? 'calc(100% - var(--fsm-safe-top) - 8px)' : '100%'

  return (
    <Drawer
      open={open}
      onClose={layer.requestClose}
      afterOpenChange={(visible) => { if (!visible) afterClose?.() }}
      getContainer={push && tab ? tab.host : overlayHost}
      placement={push ? 'right' : 'bottom'}
      size={size}
      closable={false}
      push={false}
      mask={push ? false : { blur: false }}
      destroyOnHidden
      aria-label={label}
      rootClassName={`fsm-layer fsm-layer--${kind} is-${platform}`}
      styles={{ body: { padding: 0 } }}
    >
      <LayerContext.Provider value={layer}>
        {push && platform === 'ios' ? <div className="fsm-swipe-host" {...swipe}>{children}</div> : children}
      </LayerContext.Provider>
    </Drawer>
  )
}

export function SheetHeader({ title, onCancel }: { title: string; onCancel: () => void }) {
  const { platform } = useMobile()
  if (platform === 'ios') {
    return (
      <header className="fsm-sheet-header">
        <span className="fsm-grabber" aria-hidden="true" />
        <div className="fsm-sheet-bar">
          <Button type="link" className="fsm-sheet-cancel" onClick={onCancel}>Ləğv et</Button>
          <Title level={2} className="fsm-sheet-title" ellipsis>{title}</Title>
          <span />
        </div>
      </header>
    )
  }
  return (
    <header className="fsm-sheet-header">
      <div className="fsm-sheet-bar">
        <Button type="text" shape="circle" className="fsm-bar-icon" icon={<CloseOutlined />} aria-label="Bağla" onClick={onCancel} />
        <Title level={2} className="fsm-sheet-title" ellipsis>{title}</Title>
      </div>
    </header>
  )
}

interface FormSheetProps {
  title: string
  form: FormInstance
  onSave: () => void
  saving?: boolean
  summary?: ReactNode
  switcher?: ReactNode
  children: ReactNode
}

// Create/edit sheet: the primary action sits in a fixed footer within thumb reach, and closing with
// unsaved edits (Ləğv et, close, Escape or Android back) asks before discarding them.
export function FormSheet({ title, form, onSave, saving = false, summary, switcher, children }: FormSheetProps) {
  const { modal, overlayHost } = useMobile()
  const layer = useLayer()
  const confirming = useRef(false)

  useEffect(() => {
    if (!layer) return undefined
    layer.setCloseGuard(() => {
      if (!form.isFieldsTouched()) return true
      if (!confirming.current) {
        confirming.current = true
        modal.confirm({
          title: 'Dəyişikliklər yadda saxlanmasın?',
          content: 'Daxil etdiyiniz məlumatlar itəcək.',
          okText: 'Dəyişiklikləri at',
          okType: 'danger',
          cancelText: 'Redaktəyə davam et',
          centered: true,
          className: 'fsm-dialog',
          getContainer: overlayHost,
          onOk: layer.close,
          afterClose: () => {
            confirming.current = false
          },
        })
      }
      return false
    })
    return () => layer.setCloseGuard(null)
  }, [form, layer, modal, overlayHost])

  return (
    <div className="fsm-sheet">
      <SheetHeader title={title} onCancel={() => layer?.requestClose()} />
      {switcher && <div className="fsm-sheet-switcher">{switcher}</div>}
      <div className="fsm-sheet-body is-above-footer">{children}</div>
      <footer className={`fsm-sheet-footer${summary ? ' has-summary' : ''}`}>
        {summary && <div className="fsm-sheet-summary" aria-live="polite">{summary}</div>}
        <Button type="primary" size="large" block={!summary} className="fsm-sheet-submit" loading={saving} onClick={onSave}>Yadda saxla</Button>
      </footer>
    </div>
  )
}

export interface ChoiceOption<K extends string> {
  key: K
  label: string
  description?: string
  icon: ReactNode
  tone?: RowTone
  danger?: boolean
}

interface ChoiceSheetProps<K extends string> {
  open: boolean
  title: string
  options: ChoiceOption<K>[]
  onSelect: (key: K) => void
  onClose: () => void
}

// iOS half sheet with grouped options / Material 3 modal bottom sheet with list items.
export function ChoiceSheet<K extends string>({ open, title, options, onSelect, onClose }: ChoiceSheetProps<K>) {
  const { platform } = useMobile()
  return (
    <MobileLayer open={open} onClose={onClose} kind="choice" label={title}>
      <div className="fsm-choice">
        {platform === 'android' && <span className="fsm-drag-handle" aria-hidden="true" />}
        <div className="fsm-choice-card">
          <Text strong className="fsm-choice-title">{title}</Text>
          <div className="fsm-choice-options">
            {options.map((option) => (
              <ListRow key={option.key} icon={option.icon} tone={option.tone} title={option.label} subtitle={option.description} danger={option.danger} onClick={() => onSelect(option.key)} chevron={false} />
            ))}
          </div>
        </div>
        {platform === 'ios' && <Button block size="large" className="fsm-choice-cancel" onClick={onClose}>Ləğv et</Button>}
      </div>
    </MobileLayer>
  )
}

export function ListGroup({ title, footer, children }: { title?: ReactNode; footer?: ReactNode; children: ReactNode }) {
  return (
    <section className="fsm-group">
      {title && <Text className="fsm-group-title">{title}</Text>}
      <div className="fsm-group-body">{children}</div>
      {footer && <Text type="secondary" className="fsm-group-footer">{footer}</Text>}
    </section>
  )
}

interface ListRowProps {
  title: ReactNode
  subtitle?: ReactNode
  icon?: ReactNode
  tone?: RowTone
  round?: boolean
  trailing?: ReactNode
  onClick?: () => void
  chevron?: boolean
  danger?: boolean
  muted?: boolean
}

export function ListRow({ title, subtitle, icon, tone = 'blue', round = false, trailing, onClick, chevron = true, danger = false, muted = false }: ListRowProps) {
  const { platform } = useMobile()
  const content = (
    <>
      {icon && <span className={`fsm-row-icon is-${danger ? 'red' : tone}${round ? ' is-round' : ''}`} aria-hidden="true">{icon}</span>}
      <span className="fsm-row-main">
        <Text className={`fsm-row-title${danger ? ' is-danger' : ''}`} ellipsis>{title}</Text>
        {subtitle && <Text type="secondary" className="fsm-row-subtitle">{subtitle}</Text>}
      </span>
      {trailing && <span className="fsm-row-trailing">{trailing}</span>}
      {onClick && chevron && platform === 'ios' && <RightOutlined className="fsm-row-chevron" aria-hidden="true" />}
    </>
  )
  const rowClass = `fsm-row${icon ? (round ? ' has-avatar' : ' has-icon') : ''}${muted ? ' is-muted' : ''}`
  return onClick
    ? <button type="button" className={`${rowClass} is-interactive`} onClick={onClick}>{content}</button>
    : <div className={rowClass}>{content}</div>
}

function useCopyAction() {
  const { message } = useMobile()
  return (text: string, label: string) => {
    copyText(text).then(
      () => message.success(`${label} kopyalandı`),
      () => message.error('Kopyalamaq alınmadı'),
    )
  }
}

interface DetailRowProps {
  label: string
  value?: ReactNode
  hint?: string
  copyValue?: string
}

export function DetailRow({ label, value, hint, copyValue }: DetailRowProps) {
  const copy = useCopyAction()
  const empty = value === undefined || value === null || value === ''
  return (
    <div className="fsm-row fsm-detail-row">
      <span className="fsm-row-main">
        <Text type="secondary" className="fsm-detail-label">{label}</Text>
        <Text className="fsm-detail-value" type={empty ? 'secondary' : undefined}>{empty ? '—' : value}</Text>
        {hint && <Text type="secondary" className="fsm-detail-hint">{hint}</Text>}
      </span>
      {copyValue && !empty && (
        <Button type="text" className="fsm-copy-button" icon={<CopyOutlined />} aria-label={`${label}: kopyala`} onClick={() => copy(copyValue, label)} />
      )}
    </div>
  )
}

export function SearchField({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return (
    <Input
      className="fsm-search"
      variant="filled"
      allowClear
      prefix={<SearchOutlined aria-hidden="true" />}
      placeholder={placeholder}
      aria-label={placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      inputMode="search"
      enterKeyHint="search"
    />
  )
}

interface FilterOption<K extends string> {
  value: K
  label: string
  count?: number
}

// iOS uses a segmented control; Android uses Material 3 filter chips with result counts.
export function FilterBar<K extends string>({ options, value, onChange, label }: { options: FilterOption<K>[]; value: K; onChange: (value: K) => void; label: string }) {
  const { platform } = useMobile()
  if (platform === 'ios') {
    return <Segmented block size="small" className="fsm-segmented" aria-label={label} value={value} options={options.map((option) => ({ value: option.value, label: option.label }))} onChange={(next) => onChange(next as K)} />
  }
  return (
    <div className="fsm-chips" role="group" aria-label={label}>
      {options.map((option) => (
        <Tag.CheckableTag key={option.value} className="fsm-chip" checked={option.value === value} onChange={() => onChange(option.value)}>
          {option.label}
          {option.count !== undefined && <>{' '}<span className="fsm-chip-count">{option.count}</span></>}
        </Tag.CheckableTag>
      ))}
    </div>
  )
}

interface SectionOption<K extends string> extends FilterOption<K> {
  invalid?: boolean
}

// Form sections: iOS segmented control / Material 3 primary tabs. Sections with errors show an alert icon.
export function SectionSwitcher<K extends string>({ options, value, onChange, label }: { options: SectionOption<K>[]; value: K; onChange: (value: K) => void; label: string }) {
  const { platform } = useMobile()
  const sectionLabel = (option: SectionOption<K>) => option.invalid
    ? <span className="fsm-section-label">{option.label}<ExclamationCircleFilled className="fsm-section-error" aria-label="xəta var" /></span>
    : option.label
  if (platform === 'ios') {
    return <Segmented block className="fsm-segmented fsm-section-switcher" aria-label={label} value={value} options={options.map((option) => ({ value: option.value, label: sectionLabel(option) }))} onChange={(next) => onChange(next as K)} />
  }
  return <Tabs className="fsm-section-tabs fsm-section-switcher" aria-label={label} activeKey={value} onChange={(next) => onChange(next as K)} items={options.map((option) => ({ key: option.value, label: sectionLabel(option) }))} />
}

export function MobileEmpty({ description, action }: { description: string; action?: { label: string; onClick: () => void } }) {
  return (
    <Empty className="fsm-empty" image={Empty.PRESENTED_IMAGE_SIMPLE} description={description}>
      {action && <Button onClick={action.onClick}>{action.label}</Button>}
    </Empty>
  )
}

interface FormGroupProps {
  title: string
  description?: string
  children: ReactNode
  // Progressive disclosure: advanced, optional fields start collapsed behind a one-line summary.
  collapsible?: { summary: string }
}

export function FormGroup({ title, description, children, collapsible }: FormGroupProps) {
  return (
    <section className="fsm-form-group">
      {collapsible ? (
        <Collapse
          className="fsm-collapse"
          ghost
          expandIconPlacement="end"
          items={[{
            key: 'group',
            forceRender: true,
            label: (
              <span className="fsm-collapse-label">
                <Text className="fsm-collapse-title">{title}</Text>
                <Text type="secondary" className="fsm-collapse-summary">{collapsible.summary}</Text>
              </span>
            ),
            children: <div className="fsm-form-group-body">{children}</div>,
          }]}
        />
      ) : (
        <>
          <Text className="fsm-group-title">{title}</Text>
          <div className="fsm-form-group-body">{children}</div>
        </>
      )}
      {description && <Text type="secondary" className="fsm-group-footer">{description}</Text>}
    </section>
  )
}

export function DetailHero({ icon, tone = 'blue', title, subtitle, tags }: { icon: ReactNode; tone?: RowTone; title: ReactNode; subtitle?: ReactNode; tags?: ReactNode }) {
  return (
    <Flex vertical align="center" gap={8} className="fsm-hero">
      <span className={`fsm-hero-icon is-${tone}`} aria-hidden="true">{icon}</span>
      <Title level={2} className="fsm-hero-title">{title}</Title>
      {subtitle && <Text type="secondary" className="fsm-hero-subtitle">{subtitle}</Text>}
      {tags && <Flex wrap justify="center" gap={6}>{tags}</Flex>}
    </Flex>
  )
}

export function EditAction({ onClick }: { onClick: () => void }) {
  const { platform } = useMobile()
  return platform === 'ios'
    ? <Button type="link" className="fsm-nav-text" onClick={onClick}>Redaktə et</Button>
    : <Button type="text" shape="circle" className="fsm-bar-icon" icon={<EditOutlined />} aria-label="Redaktə et" onClick={onClick} />
}

import { createContext, useContext, useEffect, useRef } from 'react'
import type { MessageInstance } from 'antd/es/message/interface'
import type { HookAPI as ModalHookAPI } from 'antd/es/modal/useModal'
import type { MobilePlatform } from './theme'

export interface BackEntry {
  openedAt: number
  handler: () => void
}

export interface MobileContextValue {
  platform: MobilePlatform
  native: boolean
  message: MessageInstance
  modal: ModalHookAPI
  overlayHost: () => HTMLElement
  registerBack: (entry: BackEntry) => () => void
}

export interface TabContextValue {
  active: boolean
  host: () => HTMLElement
  // Increments when the active tab is tapped again: pushed screens close and the root list scrolls to the top.
  reselect: number
}

export interface LayerContextValue {
  close: () => void
  requestClose: () => void
  // A guard returns false to keep the layer open (for example, to confirm discarding unsaved changes).
  setCloseGuard: (guard: (() => boolean) | null) => void
}

export interface PickerOption<V extends string | number = string | number> {
  value: V
  label: string
  description?: string
}

export interface PickerRequest {
  title: string
  options: PickerOption[]
  value?: string | number
  clearLabel?: string
  onSelect: (value: string | number | undefined) => void
}

export const MobileContext = createContext<MobileContextValue | null>(null)
export const TabContext = createContext<TabContextValue | null>(null)
export const LayerContext = createContext<LayerContextValue | null>(null)
export const PickerContext = createContext<((request: PickerRequest) => void) | null>(null)

export function useMobile() {
  const context = useContext(MobileContext)
  if (!context) throw new Error('useMobile must be used inside MobileApp')
  return context
}

export function useLayer() {
  return useContext(LayerContext)
}

export function usePicker() {
  const context = useContext(PickerContext)
  if (!context) throw new Error('usePicker must be used inside MobileApp')
  return context
}

// Registers a handler for the Android system back action; the most recently opened layer handles it first.
// Layers in an inactive tab stay open but do not receive back actions.
export function useBackHandler(open: boolean, handler: () => void, active = true) {
  const { registerBack } = useMobile()
  const handlerRef = useRef(handler)
  const openedAt = useRef(0)

  useEffect(() => {
    handlerRef.current = handler
  })

  useEffect(() => {
    openedAt.current = open ? performance.now() : 0
  }, [open])

  useEffect(() => {
    if (!open || !active) return undefined
    return registerBack({ openedAt: openedAt.current, handler: () => handlerRef.current() })
  }, [open, active, registerBack])
}

// Runs `action` each time the active tab is tapped again (never on mount).
export function useTabReselect(enabled: boolean, action: () => void) {
  const tab = useContext(TabContext)
  const reselect = tab?.reselect ?? 0
  const seen = useRef(reselect)
  const actionRef = useRef(action)

  useEffect(() => {
    actionRef.current = action
  })

  useEffect(() => {
    if (reselect === seen.current) return
    seen.current = reselect
    if (enabled) actionRef.current()
  }, [enabled, reselect])
}

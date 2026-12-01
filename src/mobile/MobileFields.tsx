import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import { CheckOutlined, DownOutlined } from '@ant-design/icons'
import { Button, Input, Segmented, Typography } from 'antd'
import { useMobile, usePicker } from './MobileContext'
import type { PickerOption, PickerRequest } from './MobileContext'
import { ListRow, MobileEmpty, MobileLayer, SearchField, SheetHeader } from './MobileChrome'
import { haptics } from './feedback'

const { Text } = Typography

// Lists of this size or longer open as a full sheet with search.
const SEARCH_THRESHOLD = 8
const EMPTY_VALUE = '__fsm-empty__'

interface PickerFieldProps<V extends string | number> {
  id?: string
  value?: V
  onChange?: (value: V | undefined) => void
  options: PickerOption<V>[]
  title: string
  placeholder?: string
  clearLabel?: string
  disabled?: boolean
  className?: string
  'aria-label'?: string
}

// Replaces small dropdown menus with a bottom sheet picker, as iOS and Material 3 apps do.
export function PickerField<V extends string | number>({ id, value, onChange, options, title, placeholder = 'Seçin', clearLabel, disabled = false, className, 'aria-label': ariaLabel }: PickerFieldProps<V>) {
  const openPicker = usePicker()
  const selected = options.find((option) => option.value === value)
  const open = () => {
    if (!disabled) openPicker({ title, options, value, clearLabel, onSelect: (next) => onChange?.(next as V | undefined) })
  }

  return (
    <Input
      id={id}
      readOnly
      disabled={disabled}
      className={`fsm-picker${className ? ` ${className}` : ''}`}
      value={selected?.label ?? ''}
      placeholder={placeholder}
      aria-label={ariaLabel}
      aria-haspopup="dialog"
      suffix={<DownOutlined className="fsm-picker-arrow" aria-hidden="true" />}
      onClick={open}
      onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        open()
      }}
    />
  )
}

interface SegmentedFieldProps<V extends string | number> {
  id?: string
  value?: V
  onChange?: (value: V | undefined) => void
  options: Array<{ value: V; label: string }>
  // Adds a choice that stores an empty value, for optional fields such as the VAT rate.
  emptyLabel?: string
  'aria-label'?: string
}

// Short option sets are a single tap with a segmented control instead of a picker.
export function SegmentedField<V extends string | number>({ id, value, onChange, options, emptyLabel, 'aria-label': ariaLabel }: SegmentedFieldProps<V>) {
  const items: Array<{ value: string | number; label: string }> = emptyLabel ? [...options, { value: EMPTY_VALUE, label: emptyLabel }] : options
  return (
    <Segmented
      id={id}
      block
      className="fsm-segmented fsm-segmented-field"
      aria-label={ariaLabel}
      value={value ?? (emptyLabel ? EMPTY_VALUE : undefined)}
      options={items}
      onChange={(next) => onChange?.(next === EMPTY_VALUE ? undefined : (next as V))}
    />
  )
}

export interface PickerState {
  id: number
  open: boolean
  request: PickerRequest
}

interface PickerSheetProps {
  state: PickerState
  onClose: () => void
  afterClose: () => void
}

// Rendered once by MobileApp, outside every form, so pickers never inherit a field's validation styling.
export function PickerSheet({ state, onClose, afterClose }: PickerSheetProps) {
  const { platform } = useMobile()
  const [query, setQuery] = useState('')
  const { request } = state
  const searchable = request.options.length >= SEARCH_THRESHOLD
  const normalized = query.trim().toLocaleLowerCase('az')
  const options = normalized
    ? request.options.filter((option) => `${option.label} ${option.description ?? ''}`.toLocaleLowerCase('az').includes(normalized))
    : request.options

  const select = (value: string | number | undefined) => {
    haptics.selection()
    request.onSelect(value)
    onClose()
  }
  const check = <CheckOutlined className="fsm-check" aria-label="Seçilib" />

  const rows = (
    <>
      {request.clearLabel && !normalized && (
        <ListRow title={request.clearLabel} chevron={false} trailing={request.value === undefined ? check : undefined} onClick={() => select(undefined)} />
      )}
      {options.map((option) => (
        <ListRow key={String(option.value)} title={option.label} subtitle={option.description} chevron={false} trailing={option.value === request.value ? check : undefined} onClick={() => select(option.value)} />
      ))}
      {options.length === 0 && <MobileEmpty description="Nəticə tapılmadı" />}
    </>
  )

  if (searchable) {
    return (
      <MobileLayer open={state.open} onClose={onClose} afterClose={afterClose} kind="sheet" label={request.title}>
        <div className="fsm-sheet">
          <SheetHeader title={request.title} onCancel={onClose} />
          <div className="fsm-sheet-switcher">
            <SearchField value={query} onChange={setQuery} placeholder="Axtar" />
          </div>
          <div className="fsm-sheet-body">
            <section className="fsm-group">
              <div className="fsm-group-body">{rows}</div>
            </section>
          </div>
        </div>
      </MobileLayer>
    )
  }

  return (
    <MobileLayer open={state.open} onClose={onClose} afterClose={afterClose} kind="choice" label={request.title}>
      <div className="fsm-choice">
        {platform === 'android' && <span className="fsm-drag-handle" aria-hidden="true" />}
        <div className="fsm-choice-card">
          <Text strong className="fsm-choice-title">{request.title}</Text>
          <div className="fsm-choice-options">{rows}</div>
        </div>
        {platform === 'ios' && <Button block size="large" className="fsm-choice-cancel" onClick={onClose}>Ləğv et</Button>}
      </div>
    </MobileLayer>
  )
}

import { HolderOutlined, PushpinFilled, PushpinOutlined } from '@ant-design/icons'
import { Button, Tooltip } from 'antd'
import { docks } from './useNavigationDock'
import type { DockControl, DockPosition } from './useNavigationDock'

const dockLabels: Record<DockPosition, string> = {
  left: 'Sol',
  right: 'Sağ',
  top: 'Yuxarı',
  bottom: 'Aşağı',
}

export function DockGrip({ gripProps }: Pick<DockControl, 'gripProps'>) {
  return (
    <Tooltip title="Tutub istənilən kənara sürüşdürün">
      <Button
        type="text"
        size="small"
        className="dock-grip"
        icon={<HolderOutlined rotate={90} />}
        aria-label="Menyunun yerini dəyiş. Sürüşdürün və ya istiqamət düymələrindən istifadə edin"
        {...gripProps}
      />
    </Tooltip>
  )
}

export function DockPin({ pinned, togglePinned }: Pick<DockControl, 'pinned' | 'togglePinned'>) {
  const label = pinned ? 'Menyunu sabitləməni ləğv et' : 'Menyunu sabitlə'
  return (
    <Tooltip title={label}>
      <Button
        type="text"
        className="dock-pin"
        icon={pinned ? <PushpinFilled /> : <PushpinOutlined />}
        aria-label={label}
        aria-pressed={pinned}
        onClick={togglePinned}
      />
    </Tooltip>
  )
}

export function DockDropZones({ target }: { target: DockPosition | null }) {
  if (!target) return null
  return (
    <div className="dock-zones" aria-hidden="true">
      {docks.map((key) => (
        <div key={key} className={`dock-zone dock-zone--${key}${key === target ? ' is-active' : ''}`}>
          {key === target && <span>{dockLabels[key]}</span>}
        </div>
      ))}
    </div>
  )
}

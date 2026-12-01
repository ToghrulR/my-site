import { CheckOutlined, UserOutlined } from '@ant-design/icons'
import { Segmented } from 'antd'
import { useMobile } from '../MobileContext'
import { DetailHero, DetailRow, ListGroup, ListRow, MobileScreen } from '../MobileChrome'

export type Appearance = 'system' | 'light' | 'dark'

const appearanceOptions: Array<{ value: Appearance; label: string }> = [
  { value: 'system', label: 'Sistem' },
  { value: 'light', label: 'İşıqlı' },
  { value: 'dark', label: 'Tünd' },
]

const languages = [
  { key: 'AZ', label: '🇦🇿 Azərbaycan dili' },
  { key: 'EN', label: '🇬🇧 English' },
  { key: 'RU', label: '🇷🇺 Русский' },
]

interface ProfileScreenProps {
  appearance: Appearance
  onAppearanceChange: (value: Appearance) => void
  language: string
  onLanguageChange: (value: string) => void
}

export function ProfileScreen({ appearance, onAppearanceChange, language, onLanguageChange }: ProfileScreenProps) {
  const { platform } = useMobile()
  return (
    <MobileScreen title="Profil" largeTitle>
      <DetailHero icon={<UserOutlined />} title="Admin" subtitle="Administrator" />
      <ListGroup title="Görünüş">
        <div className="fsm-row">
          <Segmented block className="fsm-segmented" aria-label="Görünüş" value={appearance} options={appearanceOptions} onChange={(value) => onAppearanceChange(value as Appearance)} />
        </div>
      </ListGroup>
      <ListGroup title="Dil">
        {languages.map((item) => (
          <ListRow key={item.key} title={item.label} chevron={false} trailing={item.key === language ? <CheckOutlined className="fsm-check" aria-label="Seçilib" /> : undefined} onClick={() => onLanguageChange(item.key)} />
        ))}
      </ListGroup>
      <ListGroup title="Tətbiq haqqında">
        <DetailRow label="Versiya" value="1.0" />
        <DetailRow label="Platforma" value={platform === 'ios' ? 'iOS' : 'Android'} />
        <DetailRow label="Paket identifikatoru" value="az.finsoft.app" />
      </ListGroup>
    </MobileScreen>
  )
}

import { useState } from 'react'
import { AndroidOutlined, AppleOutlined, CheckCircleOutlined, SignalFilled, WifiOutlined } from '@ant-design/icons'
import { Alert, Card, Descriptions, Flex, Steps, Typography } from 'antd'
import { MobileApp } from './mobile/MobileApp'
import type { MobilePlatform } from './mobile/theme'

const { Text } = Typography

interface PlatformInfo {
  name: string
  guideline: string
  store: string
  minimumVersion: string
  rules: string[]
  steps: Array<{ title: string; content: string }>
}

const platformInfo: Record<MobilePlatform, PlatformInfo> = {
  ios: {
    name: 'iOS',
    guideline: 'Apple Human Interface Guidelines',
    store: 'App Store',
    minimumVersion: 'iOS 15.0',
    rules: [
      'Alt tab bar və böyük başlıqlar; aktiv taba yenidən toxunanda başa qayıdır',
      'Ekranın sol kənarından sürüşdürərək geri qayıtma',
      'Seçimlər alt paneldə: axtarış və ✓ işarəsi ilə',
      'Formalar sheet kimi: “Ləğv et” yuxarıda, “Yadda saxla” aşağıda',
      'Saxlanmamış dəyişikliklər üçün təsdiq, IBAN və VÖEN kopyalama',
    ],
    steps: [
      { title: 'Mobil build', content: 'npm run build:mobile' },
      { title: 'Xcode-da açın', content: 'npx cap open ios' },
      { title: 'İmza və arxiv', content: 'Signing & Capabilities → Product → Archive' },
      { title: 'App Store Connect', content: 'TestFlight-da yoxlayın, sonra App Review-a göndərin' },
    ],
  },
  android: {
    name: 'Android',
    guideline: 'Material Design 3',
    store: 'Google Play',
    minimumVersion: 'Android 7.0 (API 24)',
    rules: [
      'Aktiv indikatorlu naviqasiya paneli',
      'Genişlənən FAB və saylı filter chip-lər',
      'Sistem “geri” düyməsi və saxlanmamış dəyişikliklər üçün təsdiq',
      'Seçimlər bottom sheet-də, qısa seçimlər segmented düymələrlə',
      'Snackbar, haptik geri bildiriş və IBAN/VÖEN kopyalama',
    ],
    steps: [
      { title: 'Mobil build', content: 'npm run build:mobile' },
      { title: 'Android Studio-da açın', content: 'npx cap open android' },
      { title: 'İmzalanmış AAB', content: 'Build → Generate Signed App Bundle' },
      { title: 'Google Play Console', content: 'Daxili test track-ə yükləyin, sonra yayımlayın' },
    ],
  },
}

export function MobileAppPage({ platform, dark }: { platform: MobilePlatform; dark: boolean }) {
  const [appDark, setAppDark] = useState(dark)
  const info = platformInfo[platform]
  const statusTone = appDark ? 'is-dark' : 'is-light'

  return (
    <section className="mobile-preview-page" aria-label={`${info.name} mobil tətbiq`}>
      <Flex gap={24} wrap justify="center" align="flex-start">
        <div className={`mobile-device mobile-device--${platform}`}>
          <div className="mobile-device-screen">
            <div className={`mobile-device-status ${statusTone}`} aria-hidden="true">
              <span>{platform === 'ios' ? '9:41' : '12:30'}</span>
              <Flex align="center" gap={6}><SignalFilled /><WifiOutlined /><span className="mobile-device-battery" /></Flex>
            </div>
            <span className={platform === 'ios' ? 'mobile-device-island' : 'mobile-device-camera'} aria-hidden="true" />
            <MobileApp key={platform} platform={platform} systemDark={dark} onDarkChange={setAppDark} />
            <span className={`mobile-device-home ${statusTone}`} aria-hidden="true" />
          </div>
        </div>

        <Card
          className="mobile-preview-info"
          title={<Flex align="center" gap={8}>{platform === 'ios' ? <AppleOutlined /> : <AndroidOutlined />}<span>{info.name} versiyası</span></Flex>}
        >
          <Flex vertical gap={20}>
            <Alert type="info" showIcon title="Veb versiya dəyişmir. Mobil tətbiq eyni iş axınları və məlumatlarla ayrıca yığılır." />
            <Descriptions
              column={1}
              size="small"
              items={[
                { key: 'guideline', label: 'Dizayn standartı', children: info.guideline },
                { key: 'store', label: 'Mağaza', children: info.store },
                { key: 'bundle', label: 'Paket identifikatoru', children: 'az.finsoft.app' },
                { key: 'minimum', label: 'Minimum versiya', children: info.minimumVersion },
              ]}
            />
            <Flex vertical gap={8}>
              <Text strong>Tətbiq olunan platforma qaydaları</Text>
              {info.rules.map((rule) => (
                <Flex key={rule} align="center" gap={8}>
                  <CheckCircleOutlined className="mobile-preview-check" aria-hidden="true" />
                  <Text>{rule}</Text>
                </Flex>
              ))}
            </Flex>
            <Flex vertical gap={8}>
              <Text strong>Mağazaya yükləmə</Text>
              <Steps orientation="vertical" size="small" current={-1} items={info.steps} />
            </Flex>
          </Flex>
        </Card>
      </Flex>
    </section>
  )
}

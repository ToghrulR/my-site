import { Fragment, useMemo, useState } from 'react'
import { BankOutlined, DeleteOutlined, GlobalOutlined, MailOutlined, PhoneOutlined, PlusOutlined } from '@ant-design/icons'
import { Button, Flex, Form, Input, Space, Switch, Tag, Typography } from 'antd'
import type { FormInstance } from 'antd'
import {
  bankAutoFill,
  banks,
  countryName,
  countryOptions,
  currencyOptions,
  duplicatePrimaryCurrency,
  initialCounterparties,
  initials,
  legalLabels,
  legalOptions,
  newCounterpartyValues,
  phoneCountryOptions,
  roleColors,
  roleLabels,
  roleOptions,
  statusOptions,
  taxRegimeLabels,
  taxRegimeOptions,
  withAccountCurrency,
  withoutAccount,
  withPrimaryAccount,
} from '../data/counterparties'
import type { BankAccountValues, Counterparty, CounterpartyRole, CounterpartyValues } from '../data/counterparties'
import { createId } from '../data/ids'
import { useAutoLoad } from '../hooks'
import { useMobile } from '../MobileContext'
import { DetailHero, DetailRow, EditAction, FilterBar, FormGroup, FormSheet, ListGroup, ListRow, MobileEmpty, MobileLayer, MobileScreen, SearchField, SectionSwitcher } from '../MobileChrome'
import type { RowTone } from '../MobileChrome'
import { PickerField, SegmentedField } from '../MobileFields'

const { Text } = Typography

const PAGE_SIZE = 20
type RoleFilter = 'all' | CounterpartyRole
type FormSection = 'general' | 'bank' | 'details'

const roleTones: Record<CounterpartyRole, RowTone> = { Customer: 'blue', Supplier: 'green', Both: 'purple' }
const formSections: Array<{ value: FormSection; label: string }> = [
  { value: 'general', label: 'Ümumi' },
  { value: 'bank', label: 'Bank' },
  { value: 'details', label: 'Əlaqə' },
]
const detailsFields = new Set(['contact', 'position', 'country', 'city', 'address', 'phoneCountryCode', 'phone', 'email', 'website', 'notes'])
const bankOptions = banks.map((bank) => ({ value: bank.id, label: bank.name, description: `Kod ${bank.code} · SWIFT ${bank.swift}` }))

const sectionOfField = (name: Array<string | number>): FormSection =>
  name[0] === 'bankAccounts' ? 'bank' : detailsFields.has(String(name[0])) ? 'details' : 'general'

const phoneHref = (values: CounterpartyValues) => {
  if (!values.phone) return undefined
  const code = values.phoneCountryCode?.split(':')[1] ?? ''
  return `tel:${code}${values.phone.replaceAll(/\D/g, '')}`
}

const phoneLabel = (values: CounterpartyValues) => (values.phone ? `${values.phoneCountryCode?.split(':')[1] ?? ''} ${values.phone}`.trim() : undefined)

export function CounterpartiesScreen() {
  const { message } = useMobile()
  const [items, setItems] = useState<Counterparty[]>(initialCounterparties)
  const [search, setSearch] = useState('')
  const [role, setRole] = useState<RoleFilter>('all')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const query = search.trim().toLocaleLowerCase('az')
  const searched = useMemo(
    () => items.filter((item) => !query || `${item.name} ${item.values.taxId ?? ''} ${item.contact}`.toLocaleLowerCase('az').includes(query)),
    [items, query],
  )
  const filtered = role === 'all' ? searched : searched.filter((item) => item.role === role)
  const roleFilterOptions: Array<{ value: RoleFilter; label: string; count: number }> = [
    { value: 'all', label: 'Hamısı', count: searched.length },
    ...roleOptions.map((option) => ({ ...option, count: searched.filter((item) => item.role === option.value).length })),
  ]
  const hasMore = filtered.length > visibleCount
  const loadMoreRef = useAutoLoad(hasMore, () => setVisibleCount((count) => count + PAGE_SIZE), visibleCount)

  const detail = items.find((item) => item.id === detailId)
  const editing = items.find((item) => item.id === editingId)

  const resetPaging = () => setVisibleCount(PAGE_SIZE)

  const openDetail = (id: string) => {
    setDetailId(id)
    setDetailOpen(true)
  }

  const openForm = (id: string | null) => {
    setEditingId(id)
    setFormOpen(true)
  }

  const save = (values: CounterpartyValues) => {
    const today = new Date().toISOString().slice(0, 10)
    const record: Counterparty = {
      id: editingId ?? createId(),
      name: values.name,
      contact: values.contact || 'Əlaqədar şəxs göstərilməyib',
      role: values.role,
      legalStatus: values.legalStatus,
      createdAt: editing?.createdAt ?? today,
      updatedAt: today,
      values,
    }
    setItems((current) => (editingId ? current.map((item) => (item.id === editingId ? record : item)) : [record, ...current]))
    setFormOpen(false)
    message.success(`${values.name} uğurla ${editingId ? 'yeniləndi' : 'yaradıldı'}`)
  }

  // When the search matches a tax ID, the row shows the VÖEN so the user sees why it matched.
  const rowSubtitle = (item: Counterparty) => {
    const taxMatch = Boolean(query && item.values.taxId?.includes(query))
    const detailText = taxMatch ? `VÖEN ${item.values.taxId}` : item.contact
    return item.values.status === 'inactive' ? `Passiv · ${detailText}` : detailText
  }

  return (
    <>
      <MobileScreen
        title="Kontragentlər"
        largeTitle
        primaryAction={{ label: 'Yeni kontragent', icon: <PlusOutlined />, onClick: () => openForm(null) }}
        toolbar={(
          <>
            <SearchField value={search} onChange={(value) => { setSearch(value); resetPaging() }} placeholder="Ad, VÖEN və ya əlaqədar şəxs" />
            <FilterBar label="Əlaqə növü üzrə filter" options={roleFilterOptions} value={role} onChange={(value) => { setRole(value); resetPaging() }} />
          </>
        )}
      >
        {filtered.length === 0 ? (
          <MobileEmpty
            description="Axtarışa uyğun kontragent tapılmadı"
            action={query || role !== 'all' ? { label: 'Filtrləri təmizlə', onClick: () => { setSearch(''); setRole('all'); resetPaging() } } : undefined}
          />
        ) : (
          <ListGroup footer={`${filtered.length} kontragent`}>
            {filtered.slice(0, visibleCount).map((item) => (
              <ListRow
                key={item.id}
                round
                tone={roleTones[item.role]}
                icon={initials(item.name)}
                title={item.name}
                subtitle={rowSubtitle(item)}
                muted={item.values.status === 'inactive'}
                trailing={<Tag color={roleColors[item.role]}>{roleLabels[item.role]}</Tag>}
                onClick={() => openDetail(item.id)}
              />
            ))}
          </ListGroup>
        )}
        {hasMore && (
          <Button ref={loadMoreRef} block className="fsm-load-more" onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}>Daha çox göstər</Button>
        )}
      </MobileScreen>

      <MobileLayer open={detailOpen} onClose={() => setDetailOpen(false)} afterClose={() => setDetailId(null)} kind="push" label={detail?.name ?? 'Kontragent'}>
        {detail && <CounterpartyDetail item={detail} onBack={() => setDetailOpen(false)} onEdit={() => openForm(detail.id)} />}
      </MobileLayer>

      <MobileLayer open={formOpen} onClose={() => setFormOpen(false)} kind="sheet" label={editing ? 'Kontragenti redaktə et' : 'Yeni kontragent'}>
        <CounterpartyForm key={editingId ?? 'new'} initialValues={editing?.values ?? newCounterpartyValues()} editing={Boolean(editing)} onSave={save} />
      </MobileLayer>
    </>
  )
}

function CounterpartyDetail({ item, onBack, onEdit }: { item: Counterparty; onBack: () => void; onEdit: () => void }) {
  const { values } = item
  const tel = phoneHref(values)
  const accounts = values.bankAccounts ?? []
  return (
    <MobileScreen title={values.shortName || item.name} onBack={onBack} backLabel="Kontragentlər" actions={<EditAction onClick={onEdit} />}>
      <DetailHero
        icon={initials(item.name)}
        tone={roleTones[item.role]}
        title={item.name}
        subtitle={values.contact}
        tags={(
          <>
            <Tag color={roleColors[item.role]}>{roleLabels[item.role]}</Tag>
            <Tag>{legalLabels[item.legalStatus]}</Tag>
            <Tag color={values.status === 'inactive' ? 'default' : 'success'}>{values.status === 'inactive' ? 'Passiv' : 'Aktiv'}</Tag>
          </>
        )}
      />
      {(tel || values.email || values.website) && (
        <Flex className="fsm-quick-actions" gap={8}>
          {tel && <Button className="fsm-quick-action" icon={<PhoneOutlined />} href={tel}>Zəng et</Button>}
          {values.email && <Button className="fsm-quick-action" icon={<MailOutlined />} href={`mailto:${values.email}`}>E-poçt</Button>}
          {values.website && <Button className="fsm-quick-action" icon={<GlobalOutlined />} href={values.website} target="_blank" rel="noreferrer">Veb sayt</Button>}
        </Flex>
      )}
      <ListGroup title="Ümumi">
        <DetailRow label="Tam / hüquqi adı" value={values.name} />
        <DetailRow label="VÖEN" value={values.taxId} copyValue={values.taxId} />
        <DetailRow label="ƏDV statusu" value={values.taxRegime ? taxRegimeLabels[values.taxRegime] ?? values.taxRegime : undefined} />
        <DetailRow label="Yaradılıb" value={item.createdAt} />
        <DetailRow label="Yenilənib" value={item.updatedAt} />
      </ListGroup>
      <ListGroup title="Bank hesabları">
        {accounts.length === 0 ? <DetailRow label="Bank hesabı" /> : accounts.map((account, index) => (
          <Fragment key={`${account.iban ?? 'account'}-${index}`}>
            <ListRow
              icon={<BankOutlined />}
              tone="cyan"
              title={banks.find((bank) => bank.id === account.bankId)?.name ?? 'Bank seçilməyib'}
              trailing={(
                <Flex wrap justify="flex-end" gap={4}>
                  <Tag color="blue">{account.currency}</Tag>
                  {account.isPrimary && <Tag color="gold">Əsas</Tag>}
                  {account.isActive === false && <Tag>Passiv</Tag>}
                </Flex>
              )}
            />
            <DetailRow label="Hesab nömrəsi / IBAN" value={account.iban && <span className="fsm-mono">{account.iban}</span>} copyValue={account.iban} />
            {account.swift && <DetailRow label="SWIFT / BIC" value={account.swift} copyValue={account.swift} />}
          </Fragment>
        ))}
      </ListGroup>
      <ListGroup title="Əlaqə məlumatları">
        <DetailRow label="Əlaqədar şəxs" value={values.contact} />
        <DetailRow label="Vəzifə" value={values.position} />
        <DetailRow label="Telefon" value={phoneLabel(values)} />
        <DetailRow label="E-poçt" value={values.email} />
        <DetailRow label="Veb sayt" value={values.website} />
        <DetailRow label="Ölkə" value={countryName(values.country)} />
        <DetailRow label="Şəhər / Rayon" value={values.city} />
        <DetailRow label="Ünvan" value={values.address} />
        <DetailRow label="Qeydlər" value={values.notes} />
      </ListGroup>
    </MobileScreen>
  )
}

interface CounterpartyFormProps {
  initialValues: Partial<CounterpartyValues>
  editing: boolean
  onSave: (values: CounterpartyValues) => void
}

function CounterpartyForm({ initialValues, editing, onSave }: CounterpartyFormProps) {
  const { message } = useMobile()
  const [form] = Form.useForm<CounterpartyValues>()
  const [section, setSection] = useState<FormSection>('general')
  const [invalidSections, setInvalidSections] = useState<FormSection[]>([])
  const [saving, setSaving] = useState(false)

  const refreshInvalidSections = () => {
    const sections = form.getFieldsError().filter((field) => field.errors.length > 0).map((field) => sectionOfField(field.name))
    setInvalidSections(Array.from(new Set(sections)))
  }

  const submit = async () => {
    try {
      await form.validateFields()
    } catch (error) {
      const errorFields = (error as { errorFields?: Array<{ name: Array<string | number> }> }).errorFields ?? []
      const first = errorFields[0]
      refreshInvalidSections()
      if (first) {
        setSection(sectionOfField(first.name))
        window.setTimeout(() => form.scrollToField(first.name, { block: 'center' }), 50)
        message.error('Qeyd olunan sahələri düzəldin')
      }
      return
    }
    const values = form.getFieldsValue(true) as CounterpartyValues
    const invalidCurrency = duplicatePrimaryCurrency(values.bankAccounts)
    if (invalidCurrency) {
      setSection('bank')
      message.error(`${invalidCurrency} valyutası üzrə yalnız bir əsas hesab seçilə bilər`)
      return
    }
    setSaving(true)
    await new Promise((resolve) => window.setTimeout(resolve, 450))
    setSaving(false)
    onSave(values)
  }

  return (
    <FormSheet
      title={editing ? 'Redaktə et' : 'Yeni kontragent'}
      form={form}
      onSave={submit}
      saving={saving}
      switcher={(
        <SectionSwitcher
          label="Form bölmələri"
          options={formSections.map((option) => ({ ...option, invalid: invalidSections.includes(option.value) }))}
          value={section}
          onChange={setSection}
        />
      )}
    >
      <Form form={form} layout="vertical" requiredMark="optional" initialValues={initialValues} className="fsm-form" onFieldsChange={refreshInvalidSections}>
        <div hidden={section !== 'general'}>
          <FormGroup title="Hüquqi məlumatlar">
            <Form.Item name="name" label="Tam / hüquqi adı" rules={[{ required: true, message: 'Hüquqi adı daxil edin' }]}><Input autoComplete="organization" placeholder="Kontragentin tam hüquqi adı" /></Form.Item>
            <Form.Item name="shortName" label="Qısa ad"><Input placeholder="Siyahıda görünən qısa ad" /></Form.Item>
            <Form.Item name="role" label="Əlaqə növü" rules={[{ required: true, message: 'Əlaqə növünü seçin' }]}><SegmentedField aria-label="Əlaqə növü" options={roleOptions} /></Form.Item>
            <Form.Item name="legalStatus" label="Hüquqi status" rules={[{ required: true, message: 'Hüquqi statusu seçin' }]}><PickerField title="Hüquqi status" options={legalOptions} /></Form.Item>
          </FormGroup>
          <FormGroup title="Vergi və status">
            <Form.Item name="taxId" label="VÖEN"><Input inputMode="numeric" placeholder="10 rəqəmli VÖEN" maxLength={10} /></Form.Item>
            <Form.Item name="taxRegime" label="ƏDV statusu"><PickerField title="ƏDV statusu" placeholder="ƏDV statusunu seçin" options={taxRegimeOptions} clearLabel="Seçilməyib" /></Form.Item>
            <Form.Item name="status" label="Status"><SegmentedField aria-label="Status" options={statusOptions} /></Form.Item>
          </FormGroup>
        </div>
        <div hidden={section !== 'bank'}>
          <BankAccountsFields form={form} />
        </div>
        <div hidden={section !== 'details'}>
          <FormGroup title="Əlaqədar şəxs">
            <Form.Item name="contact" label="Əlaqədar şəxs" rules={[{ required: true, message: 'Əlaqədar şəxsi daxil edin' }]}><Input autoComplete="name" placeholder="Əlaqədar şəxsin adı" /></Form.Item>
            <Form.Item name="position" label="Vəzifə"><Input autoComplete="organization-title" placeholder="Məsələn, Baş mühasib" /></Form.Item>
            <Form.Item label="Telefon">
              <Space.Compact block>
                <Form.Item name="phoneCountryCode" noStyle><PickerField className="fsm-phone-code" aria-label="Telefon ölkə kodu" title="Ölkə kodu" options={phoneCountryOptions} /></Form.Item>
                <Form.Item name="phone" noStyle><Input type="tel" inputMode="tel" autoComplete="tel-national" aria-label="Telefon nömrəsi" placeholder="12 555 12 34" /></Form.Item>
              </Space.Compact>
            </Form.Item>
            <Form.Item name="email" label="E-poçt" rules={[{ type: 'email', message: 'Düzgün e-poçt ünvanı daxil edin' }]}><Input type="email" inputMode="email" autoComplete="email" placeholder="ad@şirkət.az" /></Form.Item>
            <Form.Item name="website" label="Veb sayt" rules={[{ type: 'url', message: 'Düzgün veb sayt ünvanı daxil edin' }]}><Input type="url" inputMode="url" autoComplete="url" placeholder="https://example.com" /></Form.Item>
          </FormGroup>
          <FormGroup title="Ünvan">
            <Form.Item name="country" label="Ölkə"><PickerField title="Ölkə seçin" placeholder="Ölkə seçin" options={countryOptions} /></Form.Item>
            <Form.Item name="city" label="Şəhər / Rayon"><Input autoComplete="address-level2" placeholder="Məsələn, Bakı" /></Form.Item>
            <Form.Item name="address" label="Ünvan"><Input autoComplete="street-address" placeholder="Küçə, bina" /></Form.Item>
            <Form.Item name="notes" label="Qeydlər"><Input.TextArea autoSize={{ minRows: 3, maxRows: 6 }} placeholder="Kontragent haqqında faydalı qeydlər" /></Form.Item>
          </FormGroup>
        </div>
      </Form>
    </FormSheet>
  )
}

function BankAccountsFields({ form }: { form: FormInstance<CounterpartyValues> }) {
  const { message } = useMobile()
  const accounts: BankAccountValues[] = Form.useWatch('bankAccounts', { form, preserve: true }) ?? []
  const setAccounts = (next: BankAccountValues[]) => form.setFieldsValue({ bankAccounts: next })

  return (
    <Form.List name="bankAccounts">
      {(fields, { add }) => (
        <Flex vertical gap={16}>
          {fields.map((field, index) => {
            const account = accounts[index]
            const bank = banks.find((item) => item.id === account?.bankId)
            return (
              <FormGroup key={field.key} title={`Bank hesabı ${index + 1}`}>
                <Flex className="fsm-inline-row" align="center" justify="space-between" gap={12}>
                  <Space size={8}>
                    <Tag color="blue">{account?.currency ?? 'AZN'}</Tag>
                    {account?.isPrimary && <Tag color="gold">Əsas hesab</Tag>}
                  </Space>
                  <Button type="text" danger icon={<DeleteOutlined />} aria-label={`Bank hesabı ${index + 1} sil`} onClick={() => setAccounts(withoutAccount(accounts, index))} />
                </Flex>
                <Form.Item name={[field.name, 'bankId']} label="Bank adı">
                  <PickerField
                    title="Bank seçin"
                    placeholder="Bank seçin"
                    clearLabel="Bank seçilməyib"
                    options={bankOptions}
                    onChange={(bankId) => form.setFieldValue(['bankAccounts', index], { ...form.getFieldValue(['bankAccounts', index]), ...bankAutoFill(bankId) })}
                  />
                </Form.Item>
                <Form.Item name={[field.name, 'iban']} label="Hesab nömrəsi / IBAN"><Input className="fsm-mono" autoCapitalize="characters" autoCorrect="off" spellCheck={false} placeholder="AZ00XXXX0000000000000000" /></Form.Item>
                <Form.Item name={[field.name, 'currency']} label="Valyuta">
                  <PickerField title="Valyuta seçin" options={currencyOptions} onChange={(currency) => { if (currency) setAccounts(withAccountCurrency(accounts, index, currency)) }} />
                </Form.Item>
                {bank && (
                  <div className="fsm-readonly-grid" aria-label="Bank rekvizitləri">
                    <DetailRow label="Bank kodu" value={account?.bankCode} />
                    <DetailRow label="Bankın VÖEN-i" value={account?.bankTaxId} />
                    <DetailRow label="SWIFT / BIC kodu" value={account?.swift} />
                    <DetailRow label="Müxbir hesab" value={account?.correspondentAccount} />
                    <DetailRow label="Bankın ölkəsi" value={account?.bankCountry} />
                  </div>
                )}
                <Flex className="fsm-inline-row" align="center" justify="space-between">
                  <Text>Əsas hesab</Text>
                  <Switch
                    checked={Boolean(account?.isPrimary)}
                    aria-label={`Bank hesabı ${index + 1} əsas hesab`}
                    onChange={(checked) => {
                      setAccounts(withPrimaryAccount(accounts, index, checked))
                      if (checked) message.success(`${account?.currency} valyutası üçün əsas hesab seçildi`)
                    }}
                  />
                </Flex>
                <Flex className="fsm-inline-row" align="center" justify="space-between">
                  <Text>Aktiv</Text>
                  <Switch checked={account?.isActive !== false} aria-label={`Bank hesabı ${index + 1} aktiv`} onChange={(checked) => setAccounts(accounts.map((item, itemIndex) => (itemIndex === index ? { ...item, isActive: checked } : item)))} />
                </Flex>
              </FormGroup>
            )
          })}
          <Button type="dashed" block size="large" className="fsm-add-button" icon={<PlusOutlined />} onClick={() => add({ currency: 'AZN', isActive: true, isPrimary: !accounts.some((item) => item.currency === 'AZN' && item.isPrimary) })}>
            Bank hesabı əlavə et
          </Button>
        </Flex>
      )}
    </Form.List>
  )
}

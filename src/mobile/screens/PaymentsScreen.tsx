import { useMemo, useState } from 'react'
import { BankOutlined, DollarOutlined, PlusOutlined, SwapOutlined, WalletOutlined } from '@ant-design/icons'
import { Card, Flex, Tag, Typography } from 'antd'
import type { ReactNode } from 'react'
import {
  counterpartyDocumentSource,
  displayDate,
  formatAmount,
  inboundChooserTypes,
  inboundTypeTitles,
  initialRecords,
  newPaymentValues,
  otherCashFlowOptions,
  otherReceiptTypeOptions,
  paymentTypeLabels,
  refundTypeOptions,
  roundPayment,
  statusLabels,
  supplierRefundCashFlowOptions,
  supplierRefundSource,
  counterpartyCashFlowOptions,
} from '../data/payments'
import type { CreatableInboundType, InboundRecord, PaymentValues } from '../data/payments'
import { useMobile } from '../MobileContext'
import { ChoiceSheet, DetailHero, DetailRow, FilterBar, ListGroup, ListRow, MobileEmpty, MobileLayer, MobileScreen, SearchField } from '../MobileChrome'
import type { RowTone } from '../MobileChrome'
import { PaymentForm } from './PaymentForm'

const { Text } = Typography

const typeVisuals: Record<CreatableInboundType, { icon: ReactNode; tone: RowTone; filter: string }> = {
  counterparty: { icon: <WalletOutlined />, tone: 'blue', filter: 'Müştəridən' },
  supplierRefund: { icon: <SwapOutlined />, tone: 'green', filter: 'Təchizatçıdan' },
  other: { icon: <DollarOutlined />, tone: 'orange', filter: 'Digər' },
}

const allCashFlowOptions = [...counterpartyCashFlowOptions, ...supplierRefundCashFlowOptions, ...otherCashFlowOptions]
const labelOf = (options: Array<{ value: string; label: string }>, value?: string) => options.find((option) => option.value === value)?.label ?? value

const paymentTypeLabel = (type: InboundRecord['type'], value?: string) =>
  type === 'supplierRefund' ? labelOf(refundTypeOptions, value) ?? paymentTypeLabels[value ?? ''] : type === 'other' ? labelOf(otherReceiptTypeOptions, value) ?? paymentTypeLabels[value ?? ''] : paymentTypeLabels[value ?? ''] ?? value

const monthNames = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'İyun', 'İyul', 'Avqust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr']

interface MonthGroup {
  key: string
  label: string
  records: InboundRecord[]
}

// Operations are listed newest first under month headers, as in banking and accounting apps.
const groupByMonth = (records: InboundRecord[]) => records.reduce<MonthGroup[]>((groups, record) => {
  const [, month, year] = record.date.split('.')
  const key = month && year ? `${year}-${month}` : record.date
  const monthName = monthNames[Number(month) - 1]
  const group = groups.find((item) => item.key === key)
  if (group) group.records.push(record)
  else groups.push({ key, label: monthName && year ? `${monthName} ${year}` : record.date, records: [record] })
  return groups
}, [])

const matchesSearch = (record: InboundRecord, query: string) =>
  !query || [record.documentNumber, record.payer, record.date, statusLabels[record.status], String(record.amount), formatAmount(record.amount)].join(' ').toLocaleLowerCase('az').includes(query)

export function PaymentsScreen() {
  const { message } = useMobile()
  const [records, setRecords] = useState<InboundRecord[]>(initialRecords)
  const [type, setType] = useState<CreatableInboundType>('counterparty')
  const [search, setSearch] = useState('')
  const [detailId, setDetailId] = useState<number | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [chooserOpen, setChooserOpen] = useState(false)
  const [createType, setCreateType] = useState<CreatableInboundType | null>(null)
  const [formOpen, setFormOpen] = useState(false)

  const query = search.trim().toLocaleLowerCase('az')
  const searched = useMemo(() => records.filter((record) => matchesSearch(record, query)), [records, query])
  const filtered = searched.filter((record) => record.type === type)
  const groups = groupByMonth(filtered)
  const typeOptions = inboundChooserTypes.map((item) => ({ value: item.key, label: typeVisuals[item.key].filter, count: searched.filter((record) => record.type === item.key).length }))

  const summary = [
    ...inboundChooserTypes.map((item) => ({ key: item.key, label: item.summaryLabel, icon: typeVisuals[item.key].icon, tone: typeVisuals[item.key].tone, amount: records.filter((record) => record.type === item.key).reduce((sum, record) => sum + record.amount, 0) })),
    { key: 'total', label: 'Ümumi daxilolmalar', icon: <BankOutlined />, tone: 'purple' as RowTone, amount: records.reduce((sum, record) => sum + record.amount, 0) },
  ]

  const detail = records.find((record) => record.id === detailId)

  const startCreate = (key: CreatableInboundType) => {
    setChooserOpen(false)
    setCreateType(key)
    setFormOpen(true)
  }

  const save = (values: PaymentValues) => {
    if (!createType) return
    setRecords((current) => [{
      id: Date.now(),
      type: createType,
      date: displayDate(values.date) ?? 'Bu gün',
      payer: values.payer ?? 'Daxil olan ödəniş',
      amount: values.amount ?? 0,
      currency: values.currency ?? 'AZN',
      documentNumber: `BD-${Date.now()}`,
      status: 'draft',
      createdAt: 'Bu gün',
      createdBy: 'Cari istifadəçi',
      approvalStatus: 'pending',
      approvedAt: '—',
      reconciliationStatus: 'unreconciled',
      values,
    }, ...current])
    setType(createType)
    setFormOpen(false)
    message.success(createType === 'supplierRefund' ? 'Təchizatçıdan geri ödəniş yaradıldı' : 'Daxil olan ödəniş yaradıldı')
  }

  return (
    <>
      <MobileScreen
        title="Daxilolmalar"
        largeTitle
        primaryAction={{ label: 'Yeni daxilolma', icon: <PlusOutlined />, onClick: () => setChooserOpen(true) }}
        toolbar={(
          <>
            <div className="fsm-stat-scroller" role="list" aria-label="Daxilolmaların xülasəsi">
              {summary.map((item) => {
                const content = (
                  <Flex vertical gap={4}>
                    <span className={`fsm-row-icon is-${item.tone}`} aria-hidden="true">{item.icon}</span>
                    <Text type="secondary" className="fsm-stat-label">{item.label} (AZN)</Text>
                    <Text strong className="fsm-stat-value">{formatAmount(item.amount)}</Text>
                    <Text type="secondary" className="fsm-stat-period">Bu ay</Text>
                  </Flex>
                )
                const filterKey = inboundChooserTypes.find((option) => option.key === item.key)?.key
                return (
                  <Card key={item.key} size="small" className={`fsm-stat-card${filterKey === type ? ' is-active' : ''}`} role="listitem">
                    {/* Type cards double as filters, like dashboard tiles. */}
                    {filterKey
                      ? <button type="button" className="fsm-stat-button" aria-pressed={filterKey === type} onClick={() => setType(filterKey)}>{content}</button>
                      : content}
                  </Card>
                )
              })}
            </div>
            <SearchField value={search} onChange={setSearch} placeholder="Sənəd, ödəyici və ya məbləğ" />
            <FilterBar label="Daxilolma növü" options={typeOptions} value={type} onChange={setType} />
          </>
        )}
      >
        {filtered.length === 0 ? (
          <MobileEmpty
            description={query ? 'Axtarışa uyğun əməliyyat tapılmadı' : `${inboundTypeTitles[type]} üzrə əməliyyat yoxdur`}
            action={query ? { label: 'Axtarışı təmizlə', onClick: () => setSearch('') } : undefined}
          />
        ) : groups.map((group) => (
          <ListGroup key={group.key} title={group.label} footer={`${group.records.length} əməliyyat`}>
            {group.records.map((record) => (
              <ListRow
                key={record.id}
                icon={typeVisuals[type].icon}
                tone={typeVisuals[type].tone}
                title={record.payer}
                subtitle={`${record.date} · ${record.documentNumber}`}
                trailing={(
                  <Flex vertical align="flex-end" gap={4}>
                    <Text strong className="fsm-amount">{formatAmount(record.amount)} {record.currency}</Text>
                    <Tag color={record.status === 'posted' ? 'success' : 'default'}>{statusLabels[record.status]}</Tag>
                  </Flex>
                )}
                onClick={() => { setDetailId(record.id); setDetailOpen(true) }}
              />
            ))}
          </ListGroup>
        ))}
      </MobileScreen>

      <ChoiceSheet
        open={chooserOpen}
        title="Daxilolma növünü seçin"
        onClose={() => setChooserOpen(false)}
        onSelect={startCreate}
        options={inboundChooserTypes.map((item) => ({ key: item.key, label: item.label, description: item.description, icon: typeVisuals[item.key].icon, tone: typeVisuals[item.key].tone }))}
      />

      <MobileLayer open={formOpen} onClose={() => setFormOpen(false)} afterClose={() => setCreateType(null)} kind="sheet" label="Yeni daxilolma">
        {createType && <PaymentForm type={createType} initialValues={newPaymentValues(createType, records.length)} onSave={save} />}
      </MobileLayer>

      <MobileLayer open={detailOpen} onClose={() => setDetailOpen(false)} afterClose={() => setDetailId(null)} kind="push" label={detail?.documentNumber ?? 'Əməliyyat'}>
        {detail && <PaymentDetail record={detail} onBack={() => setDetailOpen(false)} />}
      </MobileLayer>
    </>
  )
}

function PaymentDetail({ record, onBack }: { record: InboundRecord; onBack: () => void }) {
  const { values } = record
  const creatable = record.type === 'counterparty' || record.type === 'supplierRefund' || record.type === 'other'
  const visual = creatable ? typeVisuals[record.type as CreatableInboundType] : typeVisuals.other
  const isForeign = record.currency === 'USD' || record.currency === 'EUR'
  const source = record.type === 'supplierRefund' ? supplierRefundSource(values.paymentType) : counterpartyDocumentSource
  const linkedRows = (values.distributionRows ?? []).filter((row) => row.invoice)
  const contractLabel = (value?: string) => source.contracts.find((contract) => contract.value === value)?.label ?? value
  const invoiceLabel = (value?: string) => source.invoices.find((invoice) => invoice.value === value)?.label ?? value
  const distributedPrincipal = roundPayment(linkedRows.reduce((sum, row) => sum + Number(row.payment ?? 0), 0))
  const distributedVat = roundPayment(linkedRows.reduce((sum, row) => sum + Number(row.vatPayment ?? 0), 0))
  const partyLabel = record.type === 'supplierRefund' ? 'Təchizatçı' : record.type === 'other' ? 'Ödəyici / Mənbə' : 'Ödəyici'

  return (
    <MobileScreen title={record.documentNumber} onBack={onBack} backLabel="Daxilolmalar">
      <DetailHero
        icon={visual.icon}
        tone={visual.tone}
        title={`${formatAmount(record.amount)} ${record.currency}`}
        subtitle={`${inboundTypeTitles[record.type]} · ${record.payer}`}
        tags={<Tag color={record.status === 'posted' ? 'success' : 'default'}>{statusLabels[record.status]}</Tag>}
      />
      <ListGroup title="Əməliyyat məlumatları">
        <DetailRow label="Sənəd nömrəsi" value={record.documentNumber} copyValue={record.documentNumber} />
        <DetailRow label="Yaradılıb" value={record.createdAt} />
        <DetailRow label="Yaradan" value={record.createdBy} />
        <DetailRow label="Təsdiq statusu" value={record.approvalStatus === 'approved' ? 'Təsdiqlənib' : 'Gözləyir'} />
        <DetailRow label="Təsdiq tarixi" value={record.approvedAt} />
        <DetailRow label="Üzləşdirmə" value={record.reconciliationStatus === 'reconciled' ? 'Üzləşdirilib' : 'Üzləşdirilməyib'} />
      </ListGroup>
      <ListGroup title="Ödəniş və bank məlumatları">
        <DetailRow label="Ardıcıllıq nömrəsi" value={values.sequenceNumber} />
        <DetailRow label="Tarix" value={displayDate(values.date)} />
        {values.paymentType && <DetailRow label={record.type === 'supplierRefund' ? 'Geri ödənişin növü' : record.type === 'other' ? 'Daxilolmanın növü' : 'Ödəniş növü'} value={paymentTypeLabel(record.type, values.paymentType)} />}
        <DetailRow label={partyLabel} value={values.payer} />
        <DetailRow label="VÖEN" value={values.payerTin} copyValue={values.payerTin} />
        <DetailRow label="Alıcının bankı" value={values.recipientBank} />
        <DetailRow label="Alıcının hesabı" value={values.recipientAccount && <span className="fsm-mono">{values.recipientAccount}</span>} copyValue={values.recipientAccount} />
        <DetailRow label="Valyuta" value={values.currency} />
        {isForeign && <DetailRow label="Məzənnə" value={values.rate?.toFixed(4)} />}
        <DetailRow label="Valyutada məbləğ" value={values.amountInCurrency !== undefined ? `${formatAmount(values.amountInCurrency)} ${values.currency ?? ''}` : undefined} />
        {values.vatRate !== undefined && <DetailRow label="ƏDV dərəcəsi" value={`${values.vatRate}%`} />}
        {values.vatAmount !== undefined && <DetailRow label="ƏDV məbləği" value={`${formatAmount(values.vatAmount)} ${values.currency ?? ''}`} />}
        {record.type === 'counterparty' && values.vatIncluded !== undefined && <DetailRow label="ƏDV rejimi" value={values.vatIncluded ? 'ƏDV məbləğə daxildir' : 'ƏDV məbləğə əlavə olunur'} />}
        <DetailRow label="Məbləğ AZN" value={values.amount !== undefined ? `${formatAmount(values.amount)} AZN` : undefined} />
        {values.cashFlowItem && <DetailRow label="Pul vəsaitinin hərəkəti maddəsi" value={labelOf(allCashFlowOptions, values.cashFlowItem)} />}
        {values.bankReference && <DetailRow label="Bank referansı / əməliyyat №" value={values.bankReference} copyValue={values.bankReference} />}
      </ListGroup>
      {linkedRows.length > 0 ? (
        <ListGroup title="Sənəd bölgüsü" footer={`Avans: ${formatAmount(Math.max(0, roundPayment(Number(values.netAmount ?? 0) - distributedPrincipal)) + Math.max(0, roundPayment(Number(values.vatAmount ?? 0) - distributedVat)))} ${values.currency ?? ''}`}>
          {linkedRows.map((row, index) => (
            <DetailRow
              key={`${row.invoice}-${index}`}
              label={`${contractLabel(row.contract)} · ${invoiceLabel(row.invoice)}`}
              value={`${formatAmount(Number(row.payment ?? 0))} + ƏDV ${formatAmount(Number(row.vatPayment ?? 0))} ${values.currency ?? ''}`}
            />
          ))}
        </ListGroup>
      ) : record.type !== 'other' && (
        <ListGroup title="Əlaqəli sənədlər">
          <DetailRow label="Müqavilə" value={contractLabel(values.contract)} />
          <DetailRow label="Müqaviləyə əlavə" value={values.annex} />
          <DetailRow label="Qəbul sənədi" value={values.acceptanceDocument} />
          {record.type === 'supplierRefund' && <DetailRow label="Debet notu" value={values.debitNote} />}
          {record.type === 'supplierRefund' && <DetailRow label="Kredit notu" value={values.creditNote} />}
          <DetailRow label="Hesab-faktura" value={values.invoice} />
        </ListGroup>
      )}
      <ListGroup title="Əlavə məlumatlar">
        <DetailRow label="Ödənişin təyinatı" value={values.purpose} />
        <DetailRow label="Qeyd" value={values.note} />
        {(values.attachmentNames?.length ?? 0) > 0 && <DetailRow label="Əlavə fayllar" value={values.attachmentNames?.join(', ')} />}
      </ListGroup>
    </MobileScreen>
  )
}

import { useState } from 'react'
import { DeleteOutlined, PaperClipOutlined, PlusOutlined } from '@ant-design/icons'
import { Button, Card, Flex, Form, Input, InputNumber, Segmented, Switch, Typography, Upload } from 'antd'
import type { FormInstance, UploadFile } from 'antd'
import {
  annexOptions,
  calculateVat,
  contractRowValues,
  counterpartyCashFlowOptions,
  counterpartyDocumentSource,
  exchangeRatesByCurrency,
  formatAmount,
  inboundAccounts,
  inboundPayers,
  initialDistributionRows,
  invoiceRowValues,
  otherCashFlowOptions,
  otherPayers,
  otherReceiptTypeOptions,
  paymentCurrencies,
  refundTypeOptions,
  roundPayment,
  supplierRefundCashFlowOptions,
  supplierRefundPayers,
  supplierRefundSource,
  vatRateOptions,
} from '../data/payments'
import type { CreatableInboundType, DistributionRow, DocumentSource, PaymentValues } from '../data/payments'
import { useMobile } from '../MobileContext'
import { DetailRow, FormGroup, FormSheet } from '../MobileChrome'
import { PickerField, SegmentedField } from '../MobileFields'

const { Text } = Typography

type PaymentFormValues = PaymentValues & { attachments?: UploadFile[] }

const formTitles: Record<CreatableInboundType, string> = {
  counterparty: 'Müştəridən ödəniş',
  supplierRefund: 'Təchizatçıdan geri ödəniş',
  other: 'Digər daxilolma',
}

const accountOptions = inboundAccounts.map((item) => ({ value: item.value, label: item.label, description: item.value }))
const amountRules = [{ required: true, message: 'Məbləğ daxil edilməlidir' }, { type: 'number' as const, min: 0.01, message: 'Məbləğ sıfırdan böyük olmalıdır' }]

interface PaymentFormProps {
  type: CreatableInboundType
  initialValues: PaymentValues
  onSave: (values: PaymentValues) => void
}

export function PaymentForm({ type, initialValues, onSave }: PaymentFormProps) {
  const { message } = useMobile()
  const [form] = Form.useForm<PaymentFormValues>()
  const [saving, setSaving] = useState(false)
  const isCounterparty = type === 'counterparty'
  const isSupplierRefund = type === 'supplierRefund'
  const isOther = type === 'other'
  const hasAmountGroup = isCounterparty || isSupplierRefund
  const partyLabel = isSupplierRefund ? 'Təchizatçı' : isOther ? 'Ödəyici / Mənbə' : 'Ödəyici'
  const partyTinLabel = isSupplierRefund ? 'Təchizatçının VÖEN-i' : 'Ödəyicinin VÖEN-i'
  const partyOptions = isSupplierRefund ? supplierRefundPayers : isOther ? otherPayers : inboundPayers

  const payer = Form.useWatch('payer', form)
  const payerTin = Form.useWatch('payerTin', { form, preserve: true })
  const refundType = Form.useWatch('paymentType', form)
  const recipientAccount = Form.useWatch('recipientAccount', form)
  const watchedCurrency = Form.useWatch('currency', { form, preserve: true })
  const amount = Number(Form.useWatch('amountInCurrency', form) ?? 0)
  const watchedRate = Form.useWatch('rate', { form, preserve: true })
  const vatRate = Number(Form.useWatch('vatRate', form) ?? 0)
  const vatIncluded = Form.useWatch('vatIncluded', form) ?? true

  const account = inboundAccounts.find((item) => item.value === recipientAccount)
  const currency = watchedCurrency ?? account?.currency ?? 'AZN'
  const rate = Number(watchedRate ?? exchangeRatesByCurrency[currency] ?? 1)
  const isForeignCurrency = currency !== 'AZN'
  const vat = calculateVat(amount, vatRate, isCounterparty ? vatIncluded : true, rate, currency)
  const source = isSupplierRefund ? supplierRefundSource(refundType) : counterpartyDocumentSource

  const resetDocuments = (nextPayer = payer, nextCurrency = currency, nextSource = source) => {
    const contracts = nextSource.contracts.filter((contract) => contract.payer === nextPayer)
    const firstRow = contracts.length === 1 ? contractRowValues(nextSource, contracts[0].value, [], nextCurrency, vat.netAmount, vat.vatAmount) : initialDistributionRows()[0]
    form.setFieldsValue({ distributionRows: [firstRow], multipleDocuments: false })
  }

  const submit = async () => {
    try {
      await form.validateFields()
    } catch (error) {
      const first = (error as { errorFields?: Array<{ name: Array<string | number> }> }).errorFields?.[0]
      if (first) {
        form.scrollToField(first.name, { block: 'center' })
        message.error('Qeyd olunan sahələri düzəldin')
      }
      return
    }
    setSaving(true)
    const { attachments, ...values } = form.getFieldsValue(true) as PaymentFormValues
    const rows = values.distributionRows ?? []
    const singleRows = rows.slice(0, 1).map((row) => ({
      ...row,
      payment: row.invoice ? Math.min(Number(row.debt ?? 0), vat.netAmount) : 0,
      vatPayment: row.invoice ? Math.min(Number(row.debtVat ?? 0), vat.vatAmount) : 0,
    }))
    await new Promise((resolve) => window.setTimeout(resolve, 300))
    setSaving(false)
    onSave({
      ...values,
      payerTin: values.payerTin ?? partyOptions.find((item) => item.value === values.payer)?.tin,
      recipientBank: account?.bank,
      currency,
      rate: isForeignCurrency ? rate : 1,
      amount: vat.baseAmount,
      vatAmount: vat.vatAmount,
      ...(hasAmountGroup ? { netAmount: vat.netAmount, totalAmount: vat.totalAmount, distributionRows: values.multipleDocuments ? rows : singleRows } : { distributionRows: undefined }),
      attachmentNames: attachments?.map((file) => file.name),
    })
  }

  // The footer always shows what will be recorded, like a checkout total.
  const summary = (
    <Flex vertical className="fsm-summary-amount">
      <Text type="secondary" className="fsm-summary-label">Ümumi məbləğ</Text>
      <Text strong className="fsm-summary-value">{formatAmount(vat.totalAmount)} {currency}</Text>
      {isForeignCurrency && <Text type="secondary" className="fsm-summary-label">≈ {formatAmount(vat.baseAmount)} AZN</Text>}
    </Flex>
  )

  return (
    <FormSheet title={formTitles[type]} form={form} onSave={submit} saving={saving} summary={summary}>
      <Form form={form} layout="vertical" requiredMark="optional" initialValues={initialValues} className="fsm-form">
        <FormGroup title={isOther ? 'Əsas məlumatlar' : 'Ödəniş məlumatları'}>
          <DetailRow label="Sənəd nömrəsi" value={initialValues.sequenceNumber} />
          <Form.Item name="date" label="Tarix" rules={[{ required: true, message: 'Tarix daxil edilməlidir' }]}><Input type="date" /></Form.Item>
          {isOther && (
            <Form.Item name="paymentType" label="Daxilolmanın növü" rules={[{ required: true, message: 'Daxilolmanın növü seçilməlidir' }]}>
              <PickerField title="Daxilolmanın növü" placeholder="Növü seçin" options={otherReceiptTypeOptions} />
            </Form.Item>
          )}
          <Form.Item name="payer" label={partyLabel} rules={[{ required: true, message: `${partyLabel} seçilməlidir` }]}>
            <PickerField
              title={partyLabel}
              placeholder={`${partyLabel} seçin`}
              clearLabel={isOther ? 'Seçilməyib' : undefined}
              options={partyOptions.map((item) => ({ value: item.value, label: item.label, description: `VÖEN ${item.tin}` }))}
              onChange={(value) => {
                form.setFieldValue('payerTin', partyOptions.find((item) => item.value === value)?.tin)
                if (hasAmountGroup) resetDocuments(value)
              }}
            />
          </Form.Item>
          {!isOther && <DetailRow label={partyTinLabel} value={payerTin} />}
          {isSupplierRefund && (
            <Form.Item name="paymentType" label="Geri ödənişin növü" rules={[{ required: true, message: 'Geri ödənişin növü seçilməlidir' }]}>
              <PickerField title="Geri ödənişin növü" placeholder="Növü seçin" options={refundTypeOptions} onChange={(value) => resetDocuments(payer, currency, supplierRefundSource(value))} />
            </Form.Item>
          )}
          <Form.Item name="recipientAccount" label="Alıcının hesabı" rules={[{ required: true, message: 'Alıcının hesabı seçilməlidir' }]}>
            <PickerField
              title="Alıcının hesabı"
              placeholder="Hesab seçin"
              options={accountOptions}
              onChange={(value) => {
                const next = inboundAccounts.find((item) => item.value === value)
                if (!next) return
                form.setFieldsValue({ currency: next.currency, rate: exchangeRatesByCurrency[next.currency] ?? 1 })
                if (isCounterparty && next.currency !== currency) resetDocuments(payer, next.currency)
              }}
            />
          </Form.Item>
          <DetailRow label="Alıcının bankı" value={account?.bank} />
          {!hasAmountGroup && (
            <>
              <Form.Item name="amountInCurrency" label="Məbləğ" rules={amountRules}>
                <InputNumber className="fsm-full fsm-amount-input" min={0} precision={2} controls={false} inputMode="decimal" placeholder="0.00" suffix={currency} />
              </Form.Item>
              {isForeignCurrency && <DetailRow label="Məzənnə" value={rate.toFixed(4)} />}
              <DetailRow label="Məbləğ AZN" value={`${formatAmount(vat.baseAmount)} AZN`} />
              <Form.Item name="vatRate" label="ƏDV dərəcəsi"><SegmentedField aria-label="ƏDV dərəcəsi" options={vatRateOptions} emptyLabel="Yoxdur" /></Form.Item>
              <DetailRow label="ƏDV məbləği" value={`${formatAmount(vat.vatAmount)} ${currency}`} />
            </>
          )}
        </FormGroup>

        {hasAmountGroup && (
          <FormGroup title="Məbləğ və ƏDV" description="ƏDV məbləğin içində hesablanır; müştəri ödənişində xaric rejim də seçilə bilər.">
            <Form.Item name="amountInCurrency" label="Məbləğ" rules={amountRules}>
              <InputNumber className="fsm-full fsm-amount-input" min={0} precision={2} controls={false} inputMode="decimal" placeholder="0.00" />
            </Form.Item>
            <Form.Item name="currency" label="Valyuta" rules={[{ required: true, message: 'Valyuta seçilməlidir' }]}>
              <Segmented block aria-label="Valyuta" className="fsm-segmented fsm-segmented-field" options={paymentCurrencies} onChange={(value) => form.setFieldValue('rate', exchangeRatesByCurrency[String(value)] ?? 1)} />
            </Form.Item>
            <Form.Item name="vatRate" label="ƏDV dərəcəsi"><SegmentedField aria-label="ƏDV dərəcəsi" options={vatRateOptions} emptyLabel="Yoxdur" /></Form.Item>
            {isCounterparty && (
              <Flex className="fsm-inline-row" align="center" justify="space-between" gap={12}>
                <Text>ƏDV məbləğə daxildir</Text>
                <Form.Item name="vatIncluded" valuePropName="checked" noStyle><Switch aria-label="ƏDV məbləğə daxildir" /></Form.Item>
              </Flex>
            )}
            {isForeignCurrency && <DetailRow label="Məzənnə" value={rate.toFixed(4)} />}
            <div className="fsm-totals" aria-live="polite">
              <TotalCell label="ƏDV məbləği" value={vat.vatAmount} currency={currency} />
              <TotalCell label="Əsas məbləğ (ƏDV xaric)" value={vat.netAmount} currency={currency} />
              <TotalCell label="Ümumi məbləğ (ƏDV daxil)" value={vat.totalAmount} currency={currency} primary />
              {isForeignCurrency && <TotalCell label="Məbləğ AZN" value={vat.baseAmount} currency="AZN" />}
            </div>
          </FormGroup>
        )}

        {hasAmountGroup && <DocumentLinks form={form} payer={payer} currency={currency} principal={vat.netAmount} vat={vat.vatAmount} source={source} />}

        {isOther && (
          <FormGroup title="Mühasibat və təsnifat">
            <Form.Item name="cashFlowItem" label="Pul vəsaitinin hərəkəti maddəsi" rules={[{ required: true, message: 'Pul vəsaitinin hərəkəti maddəsi seçilməlidir' }]}>
              <PickerField title="Pul vəsaitinin hərəkəti maddəsi" placeholder="Maddə seçin" options={otherCashFlowOptions} />
            </Form.Item>
            <Form.Item name="bankReference" label="Bank referansı / əməliyyat №"><Input placeholder="Əməliyyat nömrəsi" /></Form.Item>
          </FormGroup>
        )}

        <FormGroup title="Əlavə məlumatlar">
          {!isOther && (
            <>
              <Form.Item name="cashFlowItem" label="Pul vəsaitinin hərəkəti maddəsi" rules={[{ required: true, message: 'Pul vəsaitinin hərəkəti maddəsi seçilməlidir' }]}>
                <PickerField title="Pul vəsaitinin hərəkəti maddəsi" placeholder="Maddə seçin" options={isSupplierRefund ? supplierRefundCashFlowOptions : counterpartyCashFlowOptions} />
              </Form.Item>
              <Form.Item name="bankReference" label="Bank referansı / əməliyyat №"><Input placeholder="Əməliyyat nömrəsi" /></Form.Item>
            </>
          )}
          <Form.Item name="purpose" label="Ödənişin təyinatı" rules={isOther ? undefined : [{ required: true, message: 'Ödənişin təyinatı daxil edilməlidir' }]}>
            <Input placeholder="Ödənişin təyinatı" />
          </Form.Item>
          <Form.Item name="note" label="Qeyd"><Input.TextArea autoSize={{ minRows: 3, maxRows: 6 }} maxLength={500} showCount placeholder="Əlavə qeyd" /></Form.Item>
          {isCounterparty && (
            <Form.Item name="attachments" label="Əlavə fayllar" valuePropName="fileList" getValueFromEvent={(event: { fileList: UploadFile[] }) => event.fileList}>
              <Upload multiple beforeUpload={() => false} maxCount={5}><Button icon={<PaperClipOutlined />}>Fayl əlavə et</Button></Upload>
            </Form.Item>
          )}
        </FormGroup>
      </Form>
    </FormSheet>
  )
}

function TotalCell({ label, value, currency, primary = false }: { label: string; value: number; currency: string; primary?: boolean }) {
  return (
    <div className={`fsm-total${primary ? ' is-primary' : ''}`}>
      <Text type="secondary" className="fsm-total-label">{label}</Text>
      <Text strong className="fsm-total-value">{formatAmount(value)} {currency}</Text>
    </div>
  )
}

interface DocumentLinksProps {
  form: FormInstance<PaymentFormValues>
  payer?: string
  currency: string
  principal: number
  vat: number
  source: DocumentSource
}

function DocumentLinks({ form, payer, currency, principal, vat, source }: DocumentLinksProps) {
  const rows: DistributionRow[] = Form.useWatch('distributionRows', { form, preserve: true }) ?? []
  const multiple = Boolean(Form.useWatch('multipleDocuments', { form, preserve: true }))
  const contracts = source.contracts.filter((contract) => !payer || contract.payer === payer)
  const otherRowsOf = (index: number) => ((form.getFieldValue('distributionRows') ?? []) as DistributionRow[]).filter((_, rowIndex) => rowIndex !== index)
  const invoiceOptions = (index: number) => source.invoices
    .filter((invoice) => invoice.contract === rows[index]?.contract && !rows.some((row, rowIndex) => rowIndex !== index && row.invoice === invoice.value))
    .map((invoice) => ({ value: invoice.value, label: invoice.label, description: `Borc ${formatAmount(invoice.debt)} + ƏDV ${formatAmount(invoice.debtVat)} AZN` }))

  const changeContract = (index: number, contract: string) => form.setFieldValue(['distributionRows', index], {
    ...form.getFieldValue(['distributionRows', index]),
    ...contractRowValues(source, contract, otherRowsOf(index), currency, principal, vat),
  })
  const changeInvoice = (index: number, invoice: string) => form.setFieldValue(['distributionRows', index], {
    ...form.getFieldValue(['distributionRows', index]),
    ...invoiceRowValues(source, invoice, otherRowsOf(index), currency, principal, vat),
  })

  // Inside Form.List names are relative to the list; the single-document link addresses the first row directly.
  const documentFields = (index: number, inList: boolean) => {
    const name = (key: keyof DistributionRow) => (inList ? [index, key] : ['distributionRows', index, key])
    return (
      <>
        <Form.Item name={name('contract')} label="Müqavilə" rules={inList ? [{ required: true, message: 'Müqavilə seçin' }] : undefined}>
          <PickerField title="Müqavilə" placeholder={payer ? 'Müqavilə seçin' : 'Əvvəlcə ödəyicini seçin'} options={contracts} onChange={(value) => { if (value) changeContract(index, value) }} />
        </Form.Item>
        <Form.Item name={name('annex')} label="Əlavə"><PickerField title="Müqaviləyə əlavə" placeholder="Əlavə seçin" clearLabel="Seçilməyib" options={annexOptions} /></Form.Item>
        <Form.Item name={name('invoice')} label={source.invoiceLabel} rules={inList ? [{ required: true, message: `${source.invoiceLabel} seçin` }] : undefined}>
          <PickerField title={source.invoiceLabel} placeholder={rows[index]?.contract ? `${source.invoiceLabel} seçin` : 'Əvvəlcə müqaviləni seçin'} disabled={!rows[index]?.contract} options={invoiceOptions(index)} onChange={(value) => { if (value) changeInvoice(index, value) }} />
        </Form.Item>
      </>
    )
  }

  const first = rows[0]
  const firstDebt = Number(first?.debt ?? 0)
  const firstDebtVat = Number(first?.debtVat ?? 0)
  const firstPayment = first?.invoice ? Math.min(firstDebt, principal) : 0
  const firstVatPayment = first?.invoice ? Math.min(firstDebtVat, vat) : 0
  const distributedPrincipal = roundPayment(rows.reduce((sum, row) => sum + Number(row.payment ?? 0), 0))
  const distributedVat = roundPayment(rows.reduce((sum, row) => sum + Number(row.vatPayment ?? 0), 0))

  const allocationRules = (index: number, field: 'payment' | 'vatPayment') => [
    { required: true, message: 'Məbləği daxil edin' },
    {
      validator: (_: unknown, value: number) => {
        const row: DistributionRow = form.getFieldValue(['distributionRows', index]) ?? {}
        if (Number(value) > Number(field === 'payment' ? row.debt : row.debtVat)) return Promise.reject(new Error('Sənəd üzrə borcu keçə bilməz'))
        const allRows: DistributionRow[] = form.getFieldValue('distributionRows') ?? []
        const allocated = roundPayment(allRows.reduce((sum, item) => sum + Number(item[field] ?? 0), 0))
        if (allocated > (field === 'payment' ? principal : vat)) return Promise.reject(new Error('Ödəniş məbləğini keçə bilməz'))
        return Promise.resolve()
      },
    },
  ]

  return (
    <>
      <FormGroup title="Sənədlə əlaqə" description={source.description}>
        <Flex className="fsm-inline-row" align="center" justify="space-between" gap={12}>
          <Text>Bir neçə sənəd üzrə bölüşdür</Text>
          <Switch
            checked={multiple}
            disabled={multiple && rows.length > 1}
            aria-label="Bir neçə sənəd üzrə bölüşdür"
            onChange={(checked) => {
              if (checked) form.setFieldsValue({ distributionRows: [{ ...first, payment: firstPayment, vatPayment: firstVatPayment }, ...rows.slice(1)] })
              form.setFieldValue('multipleDocuments', checked)
            }}
          />
        </Flex>
        {multiple && rows.length > 1 && <Text type="secondary" className="fsm-field-hint">Tək sənəd rejiminə qayıtmaq üçün əlavə sənədləri silin.</Text>}
        {!multiple && (
          <>
            {documentFields(0, false)}
            <div className="fsm-balance-grid">
              <BalanceCard title="Sənəd üzrə borc" principal={firstDebt} vat={firstDebtVat} currency={currency} />
              <BalanceCard title="Ödənişdən sonra qalıq" principal={Math.max(0, roundPayment(firstDebt - firstPayment))} vat={Math.max(0, roundPayment(firstDebtVat - firstVatPayment))} currency={currency} />
            </div>
          </>
        )}
      </FormGroup>

      {multiple && (
        <FormGroup title="Ödəniş bölgüsü">
          <div className="fsm-totals">
            <TotalCell label="Ümumi ödəniş" value={roundPayment(principal + vat)} currency={currency} primary />
            <TotalCell label="Bölüşdürülən" value={roundPayment(distributedPrincipal + distributedVat)} currency={currency} />
            <TotalCell label="Avans ödənişi" value={Math.max(0, roundPayment(principal - distributedPrincipal)) + Math.max(0, roundPayment(vat - distributedVat))} currency={currency} />
          </div>
          <Form.List name="distributionRows">
            {(fields, { add, remove }) => (
              <Flex vertical gap={12} className="fsm-distribution">
                {fields.map((field, index) => (
                  <Card key={field.key} size="small" className="fsm-distribution-card" title={`${index + 1}-ci sənəd`} extra={fields.length > 1 && <Button type="text" danger icon={<DeleteOutlined />} aria-label={`${index + 1}-ci sənədi sil`} onClick={() => remove(field.name)} />}>
                    {documentFields(field.name, true)}
                    <Text type="secondary" className="fsm-field-hint">Borc: {formatAmount(Number(rows[index]?.debt ?? 0))} + ƏDV {formatAmount(Number(rows[index]?.debtVat ?? 0))} {currency}</Text>
                    <Flex gap={12}>
                      <Form.Item name={[field.name, 'payment']} label="Əsas ödəniş" rules={allocationRules(index, 'payment')} className="fsm-grow">
                        <InputNumber className="fsm-full" min={0} precision={2} controls={false} inputMode="decimal" placeholder="0.00" />
                      </Form.Item>
                      <Form.Item name={[field.name, 'vatPayment']} label="ƏDV ödənişi" rules={allocationRules(index, 'vatPayment')} className="fsm-grow">
                        <InputNumber className="fsm-full" min={0} precision={2} controls={false} inputMode="decimal" placeholder="0.00" />
                      </Form.Item>
                    </Flex>
                  </Card>
                ))}
                <Button type="dashed" block size="large" icon={<PlusOutlined />} onClick={() => add({ payment: 0, vatPayment: 0 })}>Sənəd əlavə et</Button>
              </Flex>
            )}
          </Form.List>
        </FormGroup>
      )}
    </>
  )
}

function BalanceCard({ title, principal, vat, currency }: { title: string; principal: number; vat: number; currency: string }) {
  return (
    <div className="fsm-balance">
      <Text strong className="fsm-balance-title">{title}</Text>
      <Flex justify="space-between" gap={8}><Text type="secondary">Əsas məbləğ</Text><Text strong>{formatAmount(principal)} {currency}</Text></Flex>
      <Flex justify="space-between" gap={8}><Text type="secondary">ƏDV</Text><Text strong>{formatAmount(vat)} {currency}</Text></Flex>
    </div>
  )
}

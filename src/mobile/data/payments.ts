// Mirrors the web Inbound payment prototype data, templates and VAT/allocation rules.

export type InboundType = 'counterparty' | 'supplierRefund' | 'counterpartyAdvance' | 'accountableReturn' | 'loanReceipt' | 'depositReceipt' | 'other'
export type CreatableInboundType = 'counterparty' | 'supplierRefund' | 'other'

export interface DistributionRow {
  contract?: string
  annex?: string
  invoice?: string
  debt?: number
  payment?: number
  debtVat?: number
  vatPayment?: number
}

export interface PaymentValues {
  sequenceNumber?: string
  date?: string
  paymentType?: string
  payer?: string
  payerTin?: string
  cashFlowItem?: string
  bankReference?: string
  recipientBank?: string
  recipientAccount?: string
  currency?: string
  rate?: number
  vatRate?: number
  vatAmount?: number
  vatIncluded?: boolean
  netAmount?: number
  totalAmount?: number
  amountInCurrency?: number
  amount?: number
  multipleDocuments?: boolean
  contract?: string
  annex?: string
  acceptanceDocument?: string
  debitNote?: string
  creditNote?: string
  invoice?: string
  employee?: string
  purpose?: string
  note?: string
  attachmentNames?: string[]
  distributionRows?: DistributionRow[]
}

export interface InboundRecord {
  id: number
  type: InboundType
  date: string
  payer: string
  amount: number
  currency: string
  documentNumber: string
  status: 'draft' | 'posted'
  createdAt: string
  createdBy: string
  approvalStatus: 'approved' | 'pending'
  approvedAt: string
  reconciliationStatus: 'reconciled' | 'unreconciled'
  values: PaymentValues
}

export interface DocumentOption {
  value: string
  label: string
  contract: string
  debt: number
  debtVat: number
}

export interface DocumentSource {
  contracts: Array<{ value: string; label: string; payer?: string }>
  invoices: DocumentOption[]
  invoiceLabel: string
  description: string
}

export const inboundTypeTitles: Record<InboundType, string> = {
  counterparty: 'Kontragentdən ödəniş',
  supplierRefund: 'Təchizatçıdan geri ödəniş',
  counterpartyAdvance: 'Kontragentdən avans',
  accountableReturn: 'Təhtəlhesab şəxsdən qaytarılma',
  loanReceipt: 'Kredit vəsaitinin daxil olması',
  depositReceipt: 'Depozit və faiz gəliri',
  other: 'Digər daxilolma',
}

export const inboundChooserTypes: Array<{ key: CreatableInboundType; label: string; description: string; summaryLabel: string }> = [
  { key: 'counterparty', label: 'Müştəridən ödəniş', description: 'Müştəridən daxil olan ödəniş (avans daxil).', summaryLabel: 'Müştəridən ödənişlər' },
  { key: 'supplierRefund', label: 'Təchizatçıdan geri ödəniş', description: 'Təchizatçıdan geri ödənilən məbləğ.', summaryLabel: 'Təchizatçılardan geri ödənişlər' },
  { key: 'other', label: 'Digər daxilolma', description: 'Faiz, icarə, dividend, rüsum, sığorta və s.', summaryLabel: 'Digər daxilolmalar' },
]

export const paymentTypeLabels: Record<string, string> = {
  'bank-transfer': 'Bank köçürməsi',
  cash: 'Nağd ödəniş',
  card: 'Kartla ödəniş',
}

export const refundTypeOptions = [
  { value: 'advance-return', label: 'Avansın geri qaytarılması' },
  { value: 'goods-service-return', label: 'Malın/xidmətin geri qaytarılması üzrə ödəniş' },
]

export const otherReceiptTypeOptions = [
  { value: 'bank-interest', label: 'Bank faiz gəlirləri' },
  { value: 'dividend', label: 'Dividend gəlirləri' },
  { value: 'insurance', label: 'Sığorta ödənişi' },
  { value: 'compensation', label: 'Cərimə və kompensasiyalar' },
  { value: 'founder-funds', label: 'Təsisçi vəsaitinin daxil olması' },
  { value: 'other-receipt', label: 'Digər' },
]

export const otherCashFlowOptions = [
  { value: 'interest-income', label: 'Faiz gəlirləri' },
  { value: 'dividend-income', label: 'Dividend gəlirləri' },
  { value: 'insurance-receipt', label: 'Sığorta ödənişləri' },
  { value: 'compensation-income', label: 'Cərimə və kompensasiyalar' },
  { value: 'founder-receipt', label: 'Təsisçi vəsaitləri' },
  { value: 'other-income', label: 'Digər daxilolmalar' },
]

export const counterpartyCashFlowOptions = [
  { value: 'customer-receivables', label: 'Müştəri debitor borcları' },
  { value: 'advance-payment', label: 'Avans ödənişləri' },
]

export const supplierRefundCashFlowOptions = [{ value: 'supplier-refund', label: 'Təchizatçılardan daxilolmalar (geri ödəniş)' }]

export const vatRateOptions = [{ value: 18, label: '18%' }, { value: 0, label: '0%' }]
export const paymentCurrencies = ['AZN', 'USD', 'EUR']

export const exchangeRatesByCurrency: Record<string, number> = { AZN: 1, USD: 1.7, EUR: 1.85 }

export const inboundAccounts = [
  { value: 'AZ21NABZ00000000000000123450', label: 'Kapital Bank ASC · AZN', bank: 'Kapital Bank ASC', currency: 'AZN' },
  { value: 'AZ21PAHA00000000000000123451', label: 'PAŞA Bank ASC · AZN', bank: 'PAŞA Bank ASC', currency: 'AZN' },
  { value: 'AZ21NABZ00000000000000123452', label: 'Kapital Bank ASC · USD', bank: 'Kapital Bank ASC', currency: 'USD' },
  { value: 'AZ21PAHA00000000000000123453', label: 'PAŞA Bank ASC · EUR', bank: 'PAŞA Bank ASC', currency: 'EUR' },
]

export const inboundPayers = [
  { value: 'AzərMarket MMC', label: 'AzərMarket MMC', tin: '1403567801' },
  { value: 'Bakı Trade MMC', label: 'Bakı Trade MMC', tin: '1403567802' },
  { value: 'Caspian Logistics MMC', label: 'Caspian Logistics MMC', tin: '1403567803' },
]

export const supplierRefundPayers = [
  { value: 'Bakı Tikinti MMC', label: 'Bakı Tikinti MMC', tin: '123456789' },
  { value: 'Azərİnşaat MMC', label: 'Azərİnşaat MMC', tin: '1403567802' },
  { value: 'Caspian Təchizat MMC', label: 'Caspian Təchizat MMC', tin: '1403567803' },
]

export const otherPayers = [
  ...inboundPayers,
  { value: 'Kapital Bank ASC', label: 'Kapital Bank ASC', tin: '9900003611' },
  { value: 'PAŞA Bank ASC', label: 'PAŞA Bank ASC', tin: '1500394551' },
]

export const annexOptions = [{ value: 'annex-001', label: 'ƏL-001' }, { value: 'annex-002', label: 'ƏL-002' }]

const supplierRefundContracts = [
  { value: 'supplier-contract-001', label: 'T-2026/015', payer: 'Bakı Tikinti MMC' },
  { value: 'supplier-contract-002', label: 'T-2026/016', payer: 'Azərİnşaat MMC' },
  { value: 'supplier-contract-003', label: 'T-2026/017', payer: 'Caspian Təchizat MMC' },
]

const supplierRefundAdvanceDocuments: DocumentOption[] = [
  { value: 'OP-2026-000125', label: 'OP-2026-000125', contract: 'supplier-contract-001', debt: 3000, debtVat: 540 },
  { value: 'OP-2026-000142', label: 'OP-2026-000142', contract: 'supplier-contract-002', debt: 4000, debtVat: 720 },
  { value: 'OP-2026-000150', label: 'OP-2026-000150', contract: 'supplier-contract-003', debt: 6000, debtVat: 1080 },
]

const supplierRefundReturnDocuments: DocumentOption[] = [
  { value: 'GQ-2026-000018', label: 'GQ-2026-000018', contract: 'supplier-contract-001', debt: 2500, debtVat: 450 },
  { value: 'GQ-2026-000024', label: 'GQ-2026-000024', contract: 'supplier-contract-003', debt: 3500, debtVat: 630 },
]

const inboundContracts = [
  { value: 'contract-001', label: 'M-2026/042', payer: 'AzərMarket MMC' },
  { value: 'contract-002', label: 'M-2026/043', payer: 'Bakı Trade MMC' },
  { value: 'contract-003', label: 'M-2026/044', payer: 'Caspian Logistics MMC' },
]

const inboundInvoices: DocumentOption[] = [
  { value: 'invoice-001', label: 'HF-009814 · 10 000,00 AZN', contract: 'contract-001', debt: 10000, debtVat: 1800 },
  { value: 'invoice-002', label: 'HF-009815 · 8 000,00 AZN', contract: 'contract-001', debt: 8000, debtVat: 1440 },
  { value: 'invoice-003', label: 'HF-009816 · 6 500,00 AZN', contract: 'contract-002', debt: 6500, debtVat: 1170 },
  { value: 'invoice-004', label: 'HF-009817 · 4 200,00 AZN', contract: 'contract-003', debt: 4200, debtVat: 756 },
]

export const counterpartyDocumentSource: DocumentSource = { contracts: inboundContracts, invoices: inboundInvoices, invoiceLabel: 'Hesab-faktura', description: 'Ödənişi müqavilə və hesab-fakturaya bağlayın.' }

export const supplierRefundSource = (refundType?: string): DocumentSource => refundType === 'goods-service-return'
  ? { contracts: supplierRefundContracts, invoices: supplierRefundReturnDocuments, invoiceLabel: 'Geri qaytarılma sənədi', description: 'Geri ödənişi geri qaytarılma sənədinə bağlayın.' }
  : { contracts: supplierRefundContracts, invoices: supplierRefundAdvanceDocuments, invoiceLabel: 'İlkin ödəniş', description: 'Geri ödənişi ilkin ödənişə bağlayın.' }

export const initialDistributionRows = (): DistributionRow[] => [{ payment: 0, vatPayment: 0 }]

export const roundPayment = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100

export const formatAmount = (value: number) => value.toLocaleString('az-AZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export interface VatBreakdown {
  vatAmount: number
  netAmount: number
  totalAmount: number
  baseAmount: number
}

// VAT is included in the entered amount by default; only counterparty receipts allow VAT-exclusive entry.
export const calculateVat = (amount: number, vatRate: number, vatIncluded: boolean, rate: number, currency?: string): VatBreakdown => {
  const vatAmount = roundPayment(amount * vatRate / (vatIncluded ? 100 + vatRate : 100))
  const netAmount = vatIncluded ? roundPayment(amount - vatAmount) : amount
  const totalAmount = vatIncluded ? amount : roundPayment(amount + vatAmount)
  const baseAmount = roundPayment(totalAmount * (currency && currency !== 'AZN' ? rate : 1))
  return { vatAmount, netAmount, totalAmount, baseAmount }
}

export function invoiceRowValues(source: DocumentSource, invoiceValue: string, otherRows: DistributionRow[], currency: string, principal: number, vat: number): DistributionRow {
  const invoice = source.invoices.find((item) => item.value === invoiceValue)
  const otherPrincipal = otherRows.reduce((sum, row) => sum + Number(row.payment ?? 0), 0)
  const otherVat = otherRows.reduce((sum, row) => sum + Number(row.vatPayment ?? 0), 0)
  const rate = exchangeRatesByCurrency[currency] ?? 1
  const debt = roundPayment(Number(invoice?.debt ?? 0) / rate)
  const debtVat = roundPayment(Number(invoice?.debtVat ?? 0) / rate)
  return {
    invoice: invoiceValue,
    debt,
    debtVat,
    payment: Math.max(0, Math.min(debt, roundPayment(principal - otherPrincipal))),
    vatPayment: Math.max(0, Math.min(debtVat, roundPayment(vat - otherVat))),
  }
}

export function contractRowValues(source: DocumentSource, contract: string, otherRows: DistributionRow[], currency: string, principal: number, vat: number): DistributionRow {
  const cleared: DistributionRow = { contract, annex: undefined, invoice: undefined, debt: 0, debtVat: 0, payment: 0, vatPayment: 0 }
  const openInvoices = source.invoices.filter((invoice) => invoice.contract === contract && !otherRows.some((row) => row.invoice === invoice.value))
  return openInvoices.length === 1 ? { ...cleared, ...invoiceRowValues(source, openInvoices[0].value, otherRows, currency, principal, vat) } : cleared
}

export const statusLabels: Record<InboundRecord['status'], string> = { posted: 'Keçirilib', draft: 'Qaralama' }

const allInboundTypes = Object.keys(inboundTypeTitles) as InboundType[]

export const initialRecords: InboundRecord[] = allInboundTypes.flatMap((type, typeIndex) =>
  Array.from({ length: 10 }, (_, index): InboundRecord => {
    const amount = 1800 + typeIndex * 250 + index * 475
    const payer = ['AzərMarket MMC', 'Bakı Trade MMC', 'Caspian Logistics MMC', 'Araz Retail MMC', 'Nova Distribution MMC'][index % 5]
    const date = `${String(28 - index).padStart(2, '0')}.08.2026`
    const currency = index % 4 === 0 ? 'USD' : 'AZN'
    return {
      id: typeIndex * 10 + index + 1,
      type,
      date,
      payer,
      amount,
      currency,
      documentNumber: `BD-${String(typeIndex + 1).padStart(2, '0')}-${String(index + 1).padStart(4, '0')}`,
      status: index % 4 === 0 ? 'draft' : 'posted',
      createdAt: `${date} 10:${String(10 + index).padStart(2, '0')}`,
      createdBy: index % 2 === 0 ? 'Aysel Məmmədova' : 'Elvin Hüseynov',
      approvalStatus: index % 3 === 0 ? 'pending' : 'approved',
      approvedAt: index % 3 === 0 ? '—' : `${date} 11:30`,
      reconciliationStatus: index % 4 === 0 ? 'unreconciled' : 'reconciled',
      values: {
        sequenceNumber: `BP-${String(184 - typeIndex * 10 - index).padStart(6, '0')}`,
        date,
        paymentType: 'bank-transfer',
        payer,
        payerTin: `14035678${index}`,
        recipientBank: index % 2 === 0 ? 'Kapital Bank ASC' : 'PAŞA Bank ASC',
        recipientAccount: `AZ21NABZ0000000000000012345${index}`,
        currency,
        rate: currency === 'AZN' ? 1 : 1.7,
        amountInCurrency: amount,
        amount: currency === 'AZN' ? amount : amount * 1.7,
        contract: `M-2026/0${42 + index}`,
        annex: `ƏL-${String(index + 1).padStart(3, '0')}`,
        acceptanceDocument: `QS-${String(index + 10).padStart(4, '0')}`,
        invoice: `HF-0098${14 + index}`,
        debitNote: `DN-${String(index + 10).padStart(4, '0')}`,
        creditNote: `KN-${String(index + 10).padStart(4, '0')}`,
        purpose: 'Bank əməliyyatı üzrə ödəniş',
        note: 'Nümunə əməliyyat qeydi',
      },
    }
  }),
)

export const newPaymentValues = (type: CreatableInboundType, recordCount: number): PaymentValues => ({
  sequenceNumber: `IP-${new Date().getFullYear()}-${String(recordCount + 1).padStart(6, '0')}`,
  date: new Date().toISOString().slice(0, 10),
  amountInCurrency: 0,
  currency: 'AZN',
  rate: 1,
  ...(type === 'counterparty' ? { vatRate: 18, vatIncluded: true } : {}),
  distributionRows: initialDistributionRows(),
})

export const displayDate = (value?: string) => (value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value.split('-').reverse().join('.') : value)

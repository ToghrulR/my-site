import countries from 'i18n-iso-countries'
import azCountries from 'i18n-iso-countries/langs/az.json'

// Mirrors the web Counterparties prototype data and rules so both clients follow the same user flow.

export type CounterpartyRole = 'Customer' | 'Supplier' | 'Both'
export type CounterpartyLegalStatus = 'Legal entity' | 'Individual entrepreneur' | 'Individual'

export interface BankAccountValues {
  bankId?: number
  bankCode?: string
  bankTaxId?: string
  correspondentAccount?: string
  bankCountry?: string
  iban?: string
  swift?: string
  currency: string
  isActive?: boolean
  isPrimary?: boolean
}

export interface CounterpartyValues {
  name: string
  shortName?: string
  role: CounterpartyRole
  legalStatus: CounterpartyLegalStatus
  taxId?: string
  status?: 'active' | 'inactive'
  contact?: string
  position?: string
  notes?: string
  bankAccounts?: BankAccountValues[]
  taxRegime?: string
  country?: string
  city?: string
  address?: string
  phoneCountryCode?: string
  phone?: string
  email?: string
  website?: string
}

export interface Counterparty {
  id: string
  name: string
  contact: string
  createdAt: string
  updatedAt: string
  role: CounterpartyRole
  legalStatus: CounterpartyLegalStatus
  values: CounterpartyValues
}

export interface BankRecord {
  id: number
  name: string
  code: string
  taxId: string
  correspondentAccount: string
  swift: string
  countryCode: string
}

countries.registerLocale(azCountries)

export const banks: BankRecord[] = [
  { id: 1, name: 'Access Bank QSC', code: '505000', taxId: '1400057421', correspondentAccount: 'AZ54NABZ01350100000003056944', swift: 'ACABAZ22', countryCode: 'AZ' },
  { id: 2, name: 'AFB Bank ASC', code: '503217', taxId: '1301703781', correspondentAccount: 'AZ28NABZ01350100000003091944', swift: 'AZFIAZ22', countryCode: 'AZ' },
  { id: 3, name: 'Azərbaycan Beynəlxalq Bankı ASC', code: '805250', taxId: '9900001881', correspondentAccount: 'AZ47NABZ01350100000003002944', swift: 'IBAZAZ2X', countryCode: 'AZ' },
  { id: 4, name: 'Azərbaycan Sənaye Bankı ASC', code: '509664', taxId: '9900007981', correspondentAccount: 'AZ56NABZ01350100000003016944', swift: 'CAPNAZ22', countryCode: 'AZ' },
  { id: 5, name: 'Azər-Türk Bank ASC', code: '507699', taxId: '9900006111', correspondentAccount: 'AZ46NABZ01350100000003022944', swift: 'AZRTAZ22', countryCode: 'AZ' },
  { id: 6, name: 'Bank Avrasiya ASC', code: '505129', taxId: '1700792251', correspondentAccount: 'AZ92NABZ01350100000003072944', swift: 'AVRAAZ22', countryCode: 'AZ' },
  { id: 7, name: 'Bank of Baku ASC', code: '506924', taxId: '1700038881', correspondentAccount: 'AZ71NABZ01350100000003007944', swift: 'JBBKAZ22', countryCode: 'AZ' },
  { id: 8, name: 'Bank Respublika ASC', code: '505668', taxId: '9900001901', correspondentAccount: 'AZ27NABZ01350100000003014944', swift: 'BRESAZ22', countryCode: 'AZ' },
  { id: 9, name: 'Bank VTB (Azerbaijan) ASC', code: '506623', taxId: '1400117231', correspondentAccount: 'AZ59NABZ01350100000003053944', swift: 'VTBAZ22', countryCode: 'AZ' },
  { id: 10, name: 'Bank BTB ASC', code: '501145', taxId: '1302164881', correspondentAccount: 'AZ57NABZ01350100000003093944', swift: 'BBTBAZ22', countryCode: 'AZ' },
  { id: 11, name: 'Expressbank ASC', code: '505099', taxId: '1500031691', correspondentAccount: 'AZ55NABZ01350100000003036944', swift: 'AZENAZ22', countryCode: 'AZ' },
  { id: 12, name: 'Xalq Bank ASC', code: '505055', taxId: '2000296061', correspondentAccount: 'AZ68NABZ01350100000003067944', swift: 'HAJCAZ22', countryCode: 'AZ' },
  { id: 13, name: 'Kapital Bank ASC', code: '200004', taxId: '9900003611', correspondentAccount: 'AZ81NABZ01350100000003001944', swift: 'AIIBAZ2X', countryCode: 'AZ' },
  { id: 14, name: 'Melli İran Bankı Bakı filialı', code: '509761', taxId: '1300036291', correspondentAccount: 'AZ21NABZ01350100000003037944', swift: 'MELIAZ22', countryCode: 'AZ' },
  { id: 15, name: 'PAŞA Bank ASC', code: '505141', taxId: '1700767721', correspondentAccount: 'AZ29NABZ01350100000003071944', swift: 'PAHAAZ22', countryCode: 'AZ' },
  { id: 16, name: 'Premium Bank ASC', code: '507473', taxId: '9900006241', correspondentAccount: 'AZ17NABZ01350100000003020944', swift: 'AZALAZ22', countryCode: 'AZ' },
  { id: 17, name: 'Rabitabank ASC', code: '506399', taxId: '9900001061', correspondentAccount: 'AZ08NABZ01350100000003006944', swift: 'RBTAZ22', countryCode: 'AZ' },
  { id: 18, name: 'TuranBank ASC', code: '507462', taxId: '1300016391', correspondentAccount: 'AZ70NABZ01350100000003027944', swift: 'TURAAZ22', countryCode: 'AZ' },
  { id: 19, name: 'Unibank KB ASC', code: '505754', taxId: '1300017201', correspondentAccount: 'AZ90NABZ01350100000003015944', swift: 'UBAZAZ22', countryCode: 'AZ' },
  { id: 20, name: 'Yapı Kredi Bank Azərbaycan QSC', code: '509987', taxId: '9900009021', correspondentAccount: 'AZ95NABZ01350100000003012944', swift: 'KABAAZ22', countryCode: 'AZ' },
  { id: 21, name: 'Yelo Bank ASC', code: '507064', taxId: '9900014901', correspondentAccount: 'AZ45NABZ01350100000003042944', swift: 'NICBAZ22', countryCode: 'AZ' },
  { id: 22, name: 'Ziraat Bank Azərbaycan ASC', code: '512372', taxId: '1303953611', correspondentAccount: 'AZ42NABZ01350100000000095944', swift: 'TCZBAZ22', countryCode: 'AZ' },
]

export const countryFlag = (code: string) =>
  code.toUpperCase().replace(/[A-Z]/g, (letter) => String.fromCodePoint(127397 + letter.charCodeAt(0)))

export const countryName = (code?: string) => (code ? countries.getName(code, 'az') ?? code : undefined)

export const countryOptions = Object.entries(countries.getNames('az', { select: 'official' }))
  .map(([code, name]) => ({ value: code, label: `${countryFlag(code)}  ${name}`, name }))
  .sort((a, b) => a.name.localeCompare(b.name, 'az'))

export const phoneCountryOptions = [
  { country: 'AZ', code: '+994' }, { country: 'TR', code: '+90' }, { country: 'GE', code: '+995' },
  { country: 'RU', code: '+7' }, { country: 'UA', code: '+380' }, { country: 'KZ', code: '+7' },
  { country: 'US', code: '+1' }, { country: 'GB', code: '+44' }, { country: 'DE', code: '+49' },
  { country: 'FR', code: '+33' }, { country: 'IT', code: '+39' }, { country: 'ES', code: '+34' },
  { country: 'NL', code: '+31' }, { country: 'CH', code: '+41' }, { country: 'AE', code: '+971' },
  { country: 'SA', code: '+966' }, { country: 'IL', code: '+972' }, { country: 'IR', code: '+98' },
  { country: 'IN', code: '+91' }, { country: 'CN', code: '+86' }, { country: 'JP', code: '+81' },
].map(({ country, code }) => ({ value: `${country}:${code}`, label: `${countryFlag(country)} ${code}` }))

const currencyDisplayNames = new Intl.DisplayNames(['az'], { type: 'currency' })
const pinnedCurrencies = ['AZN', 'USD', 'EUR']
const currencyRank = (value: string) => (pinnedCurrencies.includes(value) ? pinnedCurrencies.indexOf(value) : pinnedCurrencies.length)
// Intl.supportedValuesOf needs iOS 15.4+, so older WebViews fall back to the most used currencies.
const supportedCurrencies = typeof Intl.supportedValuesOf === 'function'
  ? Intl.supportedValuesOf('currency')
  : ['AZN', 'USD', 'EUR', 'GBP', 'RUB', 'TRY', 'GEL', 'CHF', 'CNY', 'AED', 'KZT', 'UAH', 'JPY']

export const currencyOptions = supportedCurrencies
  .map((currency) => ({ value: currency, label: `${currency} — ${currencyDisplayNames.of(currency) ?? currency}` }))
  .sort((a, b) => currencyRank(a.value) - currencyRank(b.value) || a.value.localeCompare(b.value))

export const roleLabels: Record<CounterpartyRole, string> = {
  Customer: 'Müştəri',
  Supplier: 'Təchizatçı',
  Both: 'Hər ikisi',
}

export const roleColors: Record<CounterpartyRole, string> = {
  Customer: 'blue',
  Supplier: 'green',
  Both: 'purple',
}

export const legalLabels: Record<CounterpartyLegalStatus, string> = {
  'Legal entity': 'Hüquqi şəxs',
  'Individual entrepreneur': 'Fərdi sahibkar',
  Individual: 'Fiziki şəxs',
}

export const taxRegimeLabels: Record<string, string> = {
  'VAT payer': 'ƏDV ödəyicisi',
  'Not a VAT payer': 'ƏDV ödəyicisi deyil',
}

export const roleOptions = (Object.keys(roleLabels) as CounterpartyRole[]).map((value) => ({ value, label: roleLabels[value] }))
export const legalOptions = (Object.keys(legalLabels) as CounterpartyLegalStatus[]).map((value) => ({ value, label: legalLabels[value] }))
export const taxRegimeOptions = Object.entries(taxRegimeLabels).map(([value, label]) => ({ value, label }))
export const statusOptions = [{ value: 'active', label: 'Aktiv' }, { value: 'inactive', label: 'Passiv' }]

export const newCounterpartyValues = (): Partial<CounterpartyValues> => ({
  role: 'Customer',
  legalStatus: 'Legal entity',
  status: 'active',
  bankAccounts: [{ currency: 'AZN', isActive: true, isPrimary: true }],
  country: 'AZ',
  phoneCountryCode: 'AZ:+994',
})

type SeedRow = Pick<Counterparty, 'name' | 'contact' | 'createdAt' | 'updatedAt' | 'role' | 'legalStatus'>

const seedRows: SeedRow[] = [
  { name: 'Azersun Holding', contact: 'Anar Məmmədov', createdAt: '2026-08-01', updatedAt: '2026-08-22', role: 'Customer', legalStatus: 'Legal entity' },
  { name: 'Pasha Holding', contact: 'Leyla Əliyeva', createdAt: '2026-08-02', updatedAt: '2026-08-22', role: 'Supplier', legalStatus: 'Legal entity' },
  { name: 'SOCAR Trading', contact: 'Rəşad İbrahimov', createdAt: '2026-08-03', updatedAt: '2026-08-23', role: 'Both', legalStatus: 'Legal entity' },
  ...['Azerbaijan Railways', 'Baku Steel Company', 'Azerbaijan Airlines', 'Sumgayit Technologies Park', 'AGBank', 'Gilan Holding', 'Norm Cement', 'Azersun Dairy', 'Turan Bank', 'Silk Way Group', 'Veysəloğlu Group', 'AtaHolding', 'Akkord Industry', 'Baku Electronics', 'Improtex Group', 'Avrora Group', 'Gilan Textile Park', 'Caspian European Club', 'Araz Supermarket', 'Kontakt Home', 'Optimal Electronics'].map((name, index): SeedRow => ({
    name,
    contact: ['Gül Həsənova', 'Elvin Quliyev', 'Nigar Əhmədova'][index % 3],
    createdAt: '2026-08-10',
    updatedAt: '2026-08-25',
    role: (['Customer', 'Supplier', 'Both'] as const)[index % 3],
    legalStatus: 'Legal entity',
  })),
]

export const bankAutoFill = (bankId?: number): Partial<BankAccountValues> => {
  const bank = banks.find((item) => item.id === bankId)
  return {
    bankId: bank?.id,
    bankCode: bank?.code,
    bankTaxId: bank?.taxId,
    correspondentAccount: bank?.correspondentAccount,
    swift: bank?.swift,
    bankCountry: bank ? `${countryFlag(bank.countryCode)}  ${countryName(bank.countryCode)}` : undefined,
  }
}

export const initialCounterparties: Counterparty[] = seedRows.map((item, index) => {
  const slug = item.name.toLowerCase().replaceAll(/[^a-z0-9]/g, '')
  const phoneDigits = String(2000000 + index * 731)
  return {
    ...item,
    id: String(index + 1),
    values: {
      name: item.name,
      shortName: item.name.split(' ')[0],
      role: item.role,
      legalStatus: item.legalStatus,
      taxId: `14${String(10000000 + index * 137).slice(-8)}`,
      contact: item.contact,
      position: ['Baş mühasib', 'Satınalma meneceri', 'Maliyyə direktoru'][index % 3],
      status: index % 9 === 0 ? 'inactive' : 'active',
      taxRegime: index % 4 === 0 ? 'Not a VAT payer' : 'VAT payer',
      country: index % 5 === 0 ? 'TR' : 'AZ',
      city: index % 5 === 0 ? 'İstanbul' : ['Bakı', 'Sumqayıt', 'Gəncə'][index % 3],
      address: `${['Nizami', 'Xətai', 'Heydər Əliyev'][index % 3]} küçəsi, ${index + 12}`,
      phoneCountryCode: index % 5 === 0 ? 'TR:+90' : 'AZ:+994',
      phone: `50 ${phoneDigits.slice(-7, -4)} ${phoneDigits.slice(-4, -2)} ${phoneDigits.slice(-2)}`,
      email: `elaqe${index + 1}@${slug}.az`,
      website: `https://www.${slug}.az`,
      notes: index % 3 === 0 ? 'Müqavilə şərtləri hər rüb yenilənir.' : 'Standart ödəniş şərtləri tətbiq olunur.',
      bankAccounts: [{
        ...bankAutoFill((index % banks.length) + 1),
        iban: `AZ${String(10 + index).padStart(2, '0')}NABZ0135010000000${String(3056944 + index).padStart(7, '0')}`,
        currency: index % 4 === 0 ? 'USD' : 'AZN',
        isActive: true,
        isPrimary: true,
      }],
    },
  }
})

// At most one primary account per currency: enabling one clears the others in the same currency.
export const withPrimaryAccount = (accounts: BankAccountValues[], index: number, isPrimary: boolean): BankAccountValues[] => {
  const currency = accounts[index]?.currency
  return accounts.map((account, accountIndex) => ({
    ...account,
    isPrimary: accountIndex === index ? isPrimary : isPrimary && account.currency === currency ? false : account.isPrimary,
  }))
}

// Moving a primary account to another currency hands its primary flag to the next account in the old currency.
export const withAccountCurrency = (accounts: BankAccountValues[], index: number, currency: string): BankAccountValues[] => {
  const current = accounts[index]
  if (!current || current.currency === currency) return accounts
  const fallbackIndex = current.isPrimary ? accounts.findIndex((account, accountIndex) => accountIndex !== index && account.currency === current.currency) : -1
  return accounts.map((account, accountIndex) => ({
    ...account,
    currency: accountIndex === index ? currency : account.currency,
    isPrimary: accountIndex === index
      ? current.isPrimary
      : accountIndex === fallbackIndex
        ? true
        : current.isPrimary && account.currency === currency ? false : account.isPrimary,
  }))
}

export const withoutAccount = (accounts: BankAccountValues[], index: number): BankAccountValues[] => {
  const removed = accounts[index]
  const fallbackIndex = removed?.isPrimary ? accounts.findIndex((account, accountIndex) => accountIndex !== index && account.currency === removed.currency) : -1
  return accounts
    .map((account, accountIndex) => (accountIndex === fallbackIndex ? { ...account, isPrimary: true } : account))
    .filter((_, accountIndex) => accountIndex !== index)
}

export const duplicatePrimaryCurrency = (accounts: BankAccountValues[] = []) => {
  const counts = accounts.reduce<Record<string, number>>((groups, account) => {
    if (account.isPrimary) groups[account.currency] = (groups[account.currency] ?? 0) + 1
    return groups
  }, {})
  return Object.entries(counts).find(([, count]) => count > 1)?.[0]
}

export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toLocaleUpperCase('az')).join('')

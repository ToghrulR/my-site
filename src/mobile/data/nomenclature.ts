// Mirrors the web Nomenclature prototype data, labels and inheritance rules.

export type ItemKind = 'stock' | 'non-stock' | 'service' | 'wip' | 'finished'
export type TrackingRule = 'not-allowed' | 'allowed' | 'required'
export type CostingMethod = 'fifo' | 'avco'
export type YesNoRule = 'no' | 'yes'
export type RecordStatus = 'active' | 'archived'

export interface NomenclatureFolder {
  id: string
  name: string
  parentId?: string
  status: RecordStatus
  code?: string
  defaultItemKind?: ItemKind
  defaultBaseUom?: string
  defaultCostingMethod?: CostingMethod
  defaultExpenseItem?: string
  defaultIncomeItem?: string
  defaultPurchaseTax?: string
  defaultSalesTax?: string
  defaultHasBom?: YesNoRule
  defaultBatchTracking?: TrackingRule
  defaultExpiryTracking?: YesNoRule
  defaultSerialTracking?: TrackingRule
}

export type FolderValues = Omit<NomenclatureFolder, 'id'>

export interface NomenclatureItem {
  id: string
  name: string
  folderId: string
  baseUom?: string
  status: RecordStatus
  itemKind?: ItemKind
  costingMethod?: CostingMethod
  expenseItem?: string
  incomeItem?: string
  purchaseTax?: string
  salesTax?: string
  hasBom?: YesNoRule
  batchTracking?: TrackingRule
  expiryTracking?: YesNoRule
  serialTracking?: TrackingRule
  sku?: string
  barcodes?: string[]
}

export type ItemValues = Omit<NomenclatureItem, 'id'>

export const initialFolders: NomenclatureFolder[] = [
  { id: '1', name: 'Məhsullar', code: 'PRD', status: 'active', defaultItemKind: 'stock', defaultBaseUom: 'pcs', defaultCostingMethod: 'fifo', defaultBatchTracking: 'allowed' },
  { id: '2', name: 'Hazır məhsullar', parentId: '1', code: 'FIN', status: 'active', defaultItemKind: 'finished', defaultHasBom: 'yes', defaultBatchTracking: 'required', defaultExpiryTracking: 'yes' },
  { id: '3', name: 'Xammal və materiallar', parentId: '1', code: 'RAW', status: 'active', defaultItemKind: 'stock', defaultBaseUom: 'kg', defaultCostingMethod: 'avco', defaultBatchTracking: 'allowed' },
  { id: '4', name: 'Xidmətlər', code: 'SRV', status: 'active', defaultItemKind: 'service', defaultSerialTracking: 'not-allowed' },
  { id: '5', name: 'İş prosesində', code: 'WIP', status: 'active', defaultItemKind: 'wip', defaultHasBom: 'yes' },
  { id: '6', name: 'Arxiv məhsulları', code: 'ARC', status: 'archived', defaultItemKind: 'non-stock' },
]

export const initialItems: NomenclatureItem[] = [
  { id: '1', name: 'Günəbaxan yağı 1L', folderId: '2', status: 'active', sku: 'FIN-001', barcodes: ['4820000001'] },
  { id: '2', name: 'Buğda unu (kisə)', folderId: '3', status: 'active', batchTracking: 'required', sku: 'RAW-014' },
  { id: '3', name: 'Nəqliyyat xidməti', folderId: '4', baseUom: 'hour', status: 'active', hasBom: 'no', sku: 'SRV-002' },
  { id: '4', name: 'Yarımfabrikat qarışıq', folderId: '5', baseUom: 'kg', status: 'active', itemKind: 'wip' },
]

export const itemKindLabels: Record<ItemKind, string> = {
  stock: 'Məhsul (anbar)',
  'non-stock': 'Məhsul (anbarsız)',
  service: 'Xidmət',
  wip: 'İstehsalda olan (WIP)',
  finished: 'Hazır məhsul',
}

export const trackingLabels: Record<TrackingRule, string> = {
  'not-allowed': 'İcazə verilmir',
  allowed: 'İcazəlidir',
  required: 'Məcburidir',
}

export const baseUomLabels: Record<string, string> = {
  pcs: 'Ədəd',
  kg: 'Kiloqram',
  pkg: 'Qablaşdırma',
  box: 'Qutu',
  hour: 'Saat',
}

const toOptions = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }))

export const itemKindOptions = toOptions(itemKindLabels)
export const trackingOptions = toOptions(trackingLabels)
export const baseUomOptions = toOptions(baseUomLabels)
export const costingMethodOptions = [{ value: 'fifo', label: 'FIFO' }, { value: 'avco', label: 'AVCO (orta çəkili)' }]
export const yesNoOptions = [{ value: 'no', label: 'Xeyr' }, { value: 'yes', label: 'Bəli' }]
export const expenseOptions = [{ value: '701', label: '701 — Satışın maya dəyəri' }, { value: '711', label: '711 — Kommersiya xərcləri' }]
export const incomeOptions = [{ value: '601', label: '601 — Satış gəlirləri' }, { value: '611', label: '611 — Digər əməliyyat gəlirləri' }]
export const taxOptions = [{ value: 'vat-18', label: 'ƏDV 18%' }, { value: 'vat-0', label: 'ƏDV 0%' }, { value: 'exempt', label: 'ƏDV-dən azad' }]
export const recordStatusOptions = [{ value: 'active', label: 'Aktiv' }, { value: 'archived', label: 'Arxiv' }]

export const systemDefaults = {
  itemKind: 'stock' as ItemKind,
  baseUom: 'pcs',
  costingMethod: 'fifo' as CostingMethod,
  salesTax: 'vat-18',
  purchaseTax: 'vat-18',
  batchTracking: 'allowed' as TrackingRule,
  expiryTracking: 'no' as YesNoRule,
  serialTracking: 'not-allowed' as TrackingRule,
}

// Item kinds that participate in warehouse inventory tracking (Goods / WIP / Finished).
export const inventoryTrackedKinds: ItemKind[] = ['stock', 'wip', 'finished']

export const optionLabel = (options: Array<{ value: string; label: string }>, value?: string) => options.find((option) => option.value === value)?.label ?? value

export function collectDescendantIds(folders: NomenclatureFolder[], id: string): string[] {
  const children = folders.filter((folder) => folder.parentId === id)
  return [id, ...children.flatMap((folder) => collectDescendantIds(folders, folder.id))]
}

export function nextCategoryCode(folders: NomenclatureFolder[]): string {
  const year = new Date().getFullYear()
  const sequence = folders.reduce((maximum, folder) => {
    const match = folder.code?.match(new RegExp(`^CAT-${year}-(\\d+)$`))
    return match ? Math.max(maximum, Number(match[1])) : maximum
  }, 0) + 1
  return `CAT-${year}-${String(sequence).padStart(4, '0')}`
}

export function folderChain(folders: NomenclatureFolder[], folderId?: string): NomenclatureFolder[] {
  const chain: NomenclatureFolder[] = []
  let current = folders.find((folder) => folder.id === folderId)
  while (current) {
    chain.push(current)
    const parentId: string | undefined = current.parentId
    current = folders.find((folder) => folder.id === parentId)
  }
  return chain
}

export const folderPath = (folders: NomenclatureFolder[], folderId?: string) =>
  folderChain(folders, folderId).reverse().map((folder) => folder.name).join(' / ')

export interface ResolvedInheritance<T> {
  value: T | undefined
  state: 'overridden' | 'folder' | 'system' | 'unconfigured'
  sourceLabel: string
}

// Resolves blank fields through the hierarchy: item value → folder chain → system default.
export function resolveInheritedDetail<T>(itemValue: T | undefined, folders: NomenclatureFolder[], folderId: string | undefined, getter: (folder: NomenclatureFolder) => T | undefined, systemDefault?: T): ResolvedInheritance<T> {
  if (itemValue !== undefined && itemValue !== null) return { value: itemValue, state: 'overridden', sourceLabel: 'Fərdi dəyər' }
  for (const folder of folderChain(folders, folderId)) {
    const value = getter(folder)
    if (value !== undefined) return { value, state: 'folder', sourceLabel: `${folder.name} qovluğundan` }
  }
  if (systemDefault !== undefined) return { value: systemDefault, state: 'system', sourceLabel: 'Sistem standartından' }
  return { value: undefined, state: 'unconfigured', sourceLabel: 'Təyin edilməyib' }
}

export interface InheritedField {
  key: keyof ItemValues
  label: string
  options: Array<{ value: string; label: string }>
  getter: (folder: NomenclatureFolder) => string | undefined
  systemDefault?: string
  inventoryOnly?: boolean
}

export const inheritedItemFields: InheritedField[] = [
  { key: 'baseUom', label: 'Əsas ölçü vahidi', options: baseUomOptions, getter: (folder) => folder.defaultBaseUom, systemDefault: systemDefaults.baseUom },
  { key: 'itemKind', label: 'Nomenklatura növü', options: itemKindOptions, getter: (folder) => folder.defaultItemKind, systemDefault: systemDefaults.itemKind },
  { key: 'expenseItem', label: 'Xərc maddəsi', options: expenseOptions, getter: (folder) => folder.defaultExpenseItem },
  { key: 'incomeItem', label: 'Gəlir maddəsi', options: incomeOptions, getter: (folder) => folder.defaultIncomeItem },
  { key: 'purchaseTax', label: 'Alış vergisi', options: taxOptions, getter: (folder) => folder.defaultPurchaseTax, systemDefault: systemDefaults.purchaseTax },
  { key: 'salesTax', label: 'Satış vergisi', options: taxOptions, getter: (folder) => folder.defaultSalesTax, systemDefault: systemDefaults.salesTax },
  { key: 'hasBom', label: 'BOM / Resept', options: yesNoOptions, getter: (folder) => folder.defaultHasBom },
  { key: 'costingMethod', label: 'Maya dəyəri metodu', options: costingMethodOptions, getter: (folder) => folder.defaultCostingMethod, systemDefault: systemDefaults.costingMethod, inventoryOnly: true },
  { key: 'batchTracking', label: 'Partiya izləmə', options: trackingOptions, getter: (folder) => folder.defaultBatchTracking, systemDefault: systemDefaults.batchTracking, inventoryOnly: true },
  { key: 'expiryTracking', label: 'Son istifadə tarixi', options: yesNoOptions, getter: (folder) => folder.defaultExpiryTracking, systemDefault: systemDefaults.expiryTracking, inventoryOnly: true },
  { key: 'serialTracking', label: 'Seriya izləmə', options: trackingOptions, getter: (folder) => folder.defaultSerialTracking, systemDefault: systemDefaults.serialTracking, inventoryOnly: true },
]

export const resolveItemKind = (item: Partial<ItemValues>, folders: NomenclatureFolder[]) =>
  resolveInheritedDetail(item.itemKind, folders, item.folderId, (folder) => folder.defaultItemKind, systemDefaults.itemKind).value ?? systemDefaults.itemKind

export interface FolderDefaultField {
  key: keyof FolderValues
  label: string
  options: Array<{ value: string; label: string }>
}

export const folderDefaultFields: FolderDefaultField[] = [
  { key: 'defaultItemKind', label: 'Standart nomenklatura növü', options: itemKindOptions },
  { key: 'defaultBaseUom', label: 'Standart əsas ölçü vahidi', options: baseUomOptions },
  { key: 'defaultCostingMethod', label: 'Maya dəyəri metodu', options: costingMethodOptions },
  { key: 'defaultExpenseItem', label: 'Standart xərc maddəsi', options: expenseOptions },
  { key: 'defaultIncomeItem', label: 'Standart gəlir maddəsi', options: incomeOptions },
  { key: 'defaultPurchaseTax', label: 'Standart alış vergisi', options: taxOptions },
  { key: 'defaultSalesTax', label: 'Standart satış vergisi', options: taxOptions },
  { key: 'defaultHasBom', label: 'Standart BOM / resept', options: yesNoOptions },
  { key: 'defaultBatchTracking', label: 'Partiya izləmə', options: trackingOptions },
  { key: 'defaultExpiryTracking', label: 'Son istifadə tarixinin izlənməsi', options: yesNoOptions },
  { key: 'defaultSerialTracking', label: 'Seriya nömrəsi izləmə', options: trackingOptions },
]

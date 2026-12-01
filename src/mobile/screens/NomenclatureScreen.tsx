import { useMemo, useState } from 'react'
import { AppstoreOutlined, CheckCircleOutlined, DatabaseOutlined, DeleteOutlined, FolderAddOutlined, FolderOutlined, PlusOutlined, SyncOutlined, ToolOutlined } from '@ant-design/icons'
import { Button, Form, Input, Select, Tag } from 'antd'
import type { ReactNode } from 'react'
import {
  collectDescendantIds,
  folderChain,
  folderDefaultFields,
  folderPath,
  inheritedItemFields,
  initialFolders,
  initialItems,
  inventoryTrackedKinds,
  itemKindLabels,
  nextCategoryCode,
  optionLabel,
  recordStatusOptions,
  resolveInheritedDetail,
  resolveItemKind,
} from '../data/nomenclature'
import type { FolderValues, ItemKind, ItemValues, NomenclatureFolder, NomenclatureItem } from '../data/nomenclature'
import { createId } from '../data/ids'
import { useMobile } from '../MobileContext'
import { ChoiceSheet, DetailHero, DetailRow, EditAction, FormGroup, FormSheet, ListGroup, ListRow, MobileEmpty, MobileLayer, MobileScreen, SearchField } from '../MobileChrome'
import type { RowTone } from '../MobileChrome'
import { PickerField, SegmentedField } from '../MobileFields'

const kindVisuals: Record<ItemKind, { icon: ReactNode; tone: RowTone }> = {
  stock: { icon: <DatabaseOutlined />, tone: 'blue' },
  'non-stock': { icon: <AppstoreOutlined />, tone: 'gray' },
  service: { icon: <ToolOutlined />, tone: 'purple' },
  wip: { icon: <SyncOutlined />, tone: 'orange' },
  finished: { icon: <CheckCircleOutlined />, tone: 'green' },
}

interface StackEntry {
  id: string
  open: boolean
}

type CreateKind = 'item' | 'folder'

export function NomenclatureScreen() {
  const { message, modal, overlayHost } = useMobile()
  const [folders, setFolders] = useState<NomenclatureFolder[]>(initialFolders)
  const [items, setItems] = useState<NomenclatureItem[]>(initialItems)
  const [search, setSearch] = useState('')
  const [folderStack, setFolderStack] = useState<StackEntry[]>([])
  const [itemLayer, setItemLayer] = useState<StackEntry | null>(null)
  const [chooserOpen, setChooserOpen] = useState(false)
  const [itemForm, setItemForm] = useState<{ open: boolean; editingId: string | null; folderId?: string }>({ open: false, editingId: null })
  const [folderForm, setFolderForm] = useState<{ open: boolean; editingId: string | null; parentId?: string }>({ open: false, editingId: null })

  const openFolders = folderStack.filter((entry) => entry.open)
  const currentFolderId = openFolders[openFolders.length - 1]?.id
  const activeFolderOptions = folders.filter((folder) => folder.status === 'active').map((folder) => ({ value: folder.id, label: folderPath(folders, folder.id) }))

  const searchResults = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('az')
    return query ? items.filter((item) => `${item.name} ${item.sku ?? ''}`.toLocaleLowerCase('az').includes(query)) : []
  }, [items, search])

  const pushFolder = (id: string) => setFolderStack((stack) => [...stack.filter((entry) => entry.open), { id, open: true }])
  const popFolder = (id: string) => setFolderStack((stack) => stack.map((entry) => (entry.id === id ? { ...entry, open: false } : entry)))
  const removeFolderEntry = (id: string) => setFolderStack((stack) => stack.filter((entry) => entry.id !== id || entry.open))
  const openItem = (id: string) => setItemLayer({ id, open: true })

  const startCreate = (kind: CreateKind) => {
    setChooserOpen(false)
    const currentFolder = folders.find((folder) => folder.id === currentFolderId)
    if (kind === 'item') setItemForm({ open: true, editingId: null, folderId: currentFolder?.status === 'active' ? currentFolder.id : activeFolderOptions[0]?.value })
    else setFolderForm({ open: true, editingId: null, parentId: currentFolderId })
  }

  const saveItem = (values: ItemValues) => {
    if (itemForm.editingId) {
      setItems((current) => current.map((item) => (item.id === itemForm.editingId ? { ...item, ...values } : item)))
      message.success('Nomenklatura elementi yeniləndi')
    } else {
      setItems((current) => [...current, { id: createId(), ...values }])
      message.success('Yeni nomenklatura elementi yaradıldı')
    }
    setItemForm((state) => ({ ...state, open: false }))
  }

  const saveFolder = (values: FolderValues) => {
    const editingId = folderForm.editingId
    const scope = editingId ? collectDescendantIds(folders, editingId) : []
    if (values.status === 'archived' && (folders.some((folder) => folder.id !== editingId && scope.includes(folder.id) && folder.status === 'active') || items.some((item) => scope.includes(item.folderId) && item.status === 'active'))) {
      message.error('Aktiv alt qovluqları və ya elementləri olan qovluq arxivləşdirilə bilməz')
      return
    }
    if (editingId) {
      setFolders((current) => current.map((folder) => (folder.id === editingId ? { ...folder, ...values } : folder)))
      message.success('Qovluq məlumatları yeniləndi')
    } else {
      setFolders((current) => [...current, { id: createId(), ...values, code: nextCategoryCode(current) }])
      message.success('Yeni nomenklatura qovluğu yaradıldı')
    }
    setFolderForm((state) => ({ ...state, open: false }))
  }

  const deleteFolder = (folder: NomenclatureFolder) => {
    if (folders.some((item) => item.parentId === folder.id) || items.some((item) => item.folderId === folder.id)) {
      message.error('Alt qovluqları və ya elementləri olan qovluq silinə bilməz')
      return
    }
    modal.confirm({
      title: 'Qovluq silinsin?',
      content: `“${folder.name}” qovluğu silinəcək. Bu əməliyyatı geri qaytarmaq olmaz.`,
      okText: 'Sil',
      okType: 'danger',
      cancelText: 'Ləğv et',
      centered: true,
      className: 'fsm-dialog',
      getContainer: overlayHost,
      onOk: () => {
        setFolderForm((state) => ({ ...state, open: false }))
        popFolder(folder.id)
        setFolders((current) => current.filter((item) => item.id !== folder.id))
        message.success(`${folder.name} qovluğu silindi`)
      },
    })
  }

  const deleteItem = (item: NomenclatureItem) => {
    modal.confirm({
      title: 'Element silinsin?',
      content: `“${item.name}” elementi silinəcək. Bu əməliyyatı geri qaytarmaq olmaz.`,
      okText: 'Sil',
      okType: 'danger',
      cancelText: 'Ləğv et',
      centered: true,
      className: 'fsm-dialog',
      getContainer: overlayHost,
      onOk: () => {
        setItemLayer((layer) => (layer ? { ...layer, open: false } : layer))
        setItems((current) => current.filter((currentItem) => currentItem.id !== item.id))
        message.success(`${item.name} elementi silindi`)
      },
    })
  }

  const createAction = { label: 'Yeni', icon: <PlusOutlined />, onClick: () => setChooserOpen(true) }
  const itemRows = (list: NomenclatureItem[]) => list.map((item) => <ItemRow key={item.id} item={item} folders={folders} onOpen={() => openItem(item.id)} />)
  const folderRows = (list: NomenclatureFolder[]) => list.map((folder) => (
    <ListRow
      key={folder.id}
      icon={<FolderOutlined />}
      tone="cyan"
      title={folder.name}
      subtitle={`${items.filter((item) => collectDescendantIds(folders, folder.id).includes(item.folderId)).length} element${folder.code ? ` · ${folder.code}` : ''}`}
      trailing={folder.status === 'archived' ? <Tag>Arxiv</Tag> : undefined}
      onClick={() => pushFolder(folder.id)}
    />
  ))

  const activeItem = items.find((item) => item.id === itemLayer?.id)
  const editingItem = items.find((item) => item.id === itemForm.editingId)
  const editingFolder = folders.find((folder) => folder.id === folderForm.editingId)

  return (
    <>
      <MobileScreen
        title="Nomenklatura"
        largeTitle
        primaryAction={createAction}
        toolbar={<SearchField value={search} onChange={setSearch} placeholder="Ad və ya SKU üzrə axtarış" />}
      >
        {search.trim() ? (
          searchResults.length
            ? <ListGroup title="Nəticələr" footer={`${searchResults.length} element`}>{itemRows(searchResults)}</ListGroup>
            : <MobileEmpty description="Axtarışa uyğun element tapılmadı" action={{ label: 'Axtarışı təmizlə', onClick: () => setSearch('') }} />
        ) : (
          <>
            <ListGroup title="Qovluqlar">{folderRows(folders.filter((folder) => !folder.parentId))}</ListGroup>
            {items.length ? <ListGroup title="Bütün elementlər" footer={`${items.length} element`}>{itemRows(items)}</ListGroup> : <MobileEmpty description="Hələ element əlavə edilməyib" />}
          </>
        )}
      </MobileScreen>

      {folderStack.map((entry, depth) => {
        const folder = folders.find((item) => item.id === entry.id)
        const parent = folderStack[depth - 1]
        const scope = folder ? collectDescendantIds(folders, folder.id) : []
        const children = folders.filter((item) => item.parentId === entry.id)
        const folderItems = items.filter((item) => scope.includes(item.folderId))
        return (
          <MobileLayer key={entry.id} open={entry.open} onClose={() => popFolder(entry.id)} afterClose={() => removeFolderEntry(entry.id)} kind="push" label={folder?.name ?? 'Qovluq'}>
            {folder && (
              <MobileScreen
                title={folder.name}
                onBack={() => popFolder(entry.id)}
                backLabel={parent ? folders.find((item) => item.id === parent.id)?.name : 'Nomenklatura'}
                actions={<EditAction onClick={() => setFolderForm({ open: true, editingId: folder.id })} />}
                primaryAction={folder.status === 'active' ? createAction : undefined}
              >
                {folder.status === 'archived' && <ListGroup><DetailRow label="Status" value="Arxivdə olan qovluq" /></ListGroup>}
                {children.length > 0 && <ListGroup title="Alt qovluqlar">{folderRows(children)}</ListGroup>}
                {folderItems.length ? <ListGroup title="Elementlər" footer={`${folderItems.length} element`}>{itemRows(folderItems)}</ListGroup> : <MobileEmpty description="Bu qovluqda element yoxdur" />}
              </MobileScreen>
            )}
          </MobileLayer>
        )
      })}

      <MobileLayer open={Boolean(itemLayer?.open)} onClose={() => setItemLayer((layer) => (layer ? { ...layer, open: false } : layer))} afterClose={() => setItemLayer(null)} kind="push" label={activeItem?.name ?? 'Element'}>
        {activeItem && (
          <ItemDetail
            item={activeItem}
            folders={folders}
            backLabel={folders.find((folder) => folder.id === currentFolderId)?.name ?? 'Nomenklatura'}
            onBack={() => setItemLayer((layer) => (layer ? { ...layer, open: false } : layer))}
            onEdit={() => setItemForm({ open: true, editingId: activeItem.id })}
            onDelete={() => deleteItem(activeItem)}
          />
        )}
      </MobileLayer>

      <ChoiceSheet
        open={chooserOpen}
        title="Nə yaratmaq istəyirsiniz?"
        onClose={() => setChooserOpen(false)}
        onSelect={startCreate}
        options={[
          { key: 'item', label: 'Yeni element', description: 'Mal, xidmət və ya məhsul', icon: <AppstoreOutlined />, tone: 'blue' },
          { key: 'folder', label: 'Yeni qovluq', description: 'Elementləri qruplaşdırın və standart dəyərlər verin', icon: <FolderAddOutlined />, tone: 'cyan' },
        ]}
      />

      <MobileLayer open={itemForm.open} onClose={() => setItemForm((state) => ({ ...state, open: false }))} kind="sheet" label={editingItem ? 'Elementi redaktə et' : 'Yeni element'}>
        <ItemForm
          key={itemForm.editingId ?? `new-${itemForm.folderId}`}
          folders={folders}
          folderOptions={activeFolderOptions}
          initialValues={editingItem ?? { status: 'active', folderId: itemForm.folderId }}
          editing={Boolean(editingItem)}
          onSave={saveItem}
        />
      </MobileLayer>

      <MobileLayer open={folderForm.open} onClose={() => setFolderForm((state) => ({ ...state, open: false }))} kind="sheet" label={editingFolder ? 'Qovluğu redaktə et' : 'Yeni qovluq'}>
        <FolderForm
          key={folderForm.editingId ?? `new-${folderForm.parentId}`}
          folders={folders}
          editing={editingFolder}
          initialValues={editingFolder ?? { status: 'active', parentId: folderForm.parentId, name: '' }}
          onSave={saveFolder}
          onDelete={editingFolder ? () => deleteFolder(editingFolder) : undefined}
        />
      </MobileLayer>
    </>
  )
}

function ItemRow({ item, folders, onOpen }: { item: NomenclatureItem; folders: NomenclatureFolder[]; onOpen: () => void }) {
  const kind = resolveItemKind(item, folders)
  const uom = inheritedItemFields[0]
  const resolvedUom = resolveInheritedDetail(item.baseUom, folders, item.folderId, uom.getter, uom.systemDefault).value
  return (
    <ListRow
      icon={kindVisuals[kind].icon}
      tone={kindVisuals[kind].tone}
      title={item.name}
      subtitle={[item.sku, optionLabel(uom.options, resolvedUom), itemKindLabels[kind]].filter(Boolean).join(' · ')}
      trailing={item.status === 'archived' ? <Tag>Arxiv</Tag> : undefined}
      onClick={onOpen}
    />
  )
}

interface ItemDetailProps {
  item: NomenclatureItem
  folders: NomenclatureFolder[]
  backLabel: string
  onBack: () => void
  onEdit: () => void
  onDelete: () => void
}

function ItemDetail({ item, folders, backLabel, onBack, onEdit, onDelete }: ItemDetailProps) {
  const kind = resolveItemKind(item, folders)
  const tracksInventory = inventoryTrackedKinds.includes(kind)
  const resolvedRow = (field: (typeof inheritedItemFields)[number]) => {
    const detail = resolveInheritedDetail(item[field.key] as string | undefined, folders, item.folderId, field.getter, field.systemDefault)
    return <DetailRow key={field.key} label={field.label} value={optionLabel(field.options, detail.value)} hint={detail.sourceLabel} />
  }
  return (
    <MobileScreen title={item.name} onBack={onBack} backLabel={backLabel} actions={<EditAction onClick={onEdit} />}>
      <DetailHero
        icon={kindVisuals[kind].icon}
        tone={kindVisuals[kind].tone}
        title={item.name}
        subtitle={folderPath(folders, item.folderId)}
        tags={(
          <>
            <Tag color="blue">{itemKindLabels[kind]}</Tag>
            <Tag color={item.status === 'active' ? 'success' : 'default'}>{item.status === 'active' ? 'Aktiv' : 'Arxivdə'}</Tag>
          </>
        )}
      />
      <ListGroup title="Əsas məlumatlar">
        <DetailRow label="Qovluq" value={folderPath(folders, item.folderId)} />
        {resolvedRow(inheritedItemFields[0])}
      </ListGroup>
      <ListGroup title="Növ və mühasibat">
        {inheritedItemFields.slice(1).filter((field) => !field.inventoryOnly).map(resolvedRow)}
      </ListGroup>
      <ListGroup title="Anbar icazələri" footer={tracksInventory ? undefined : 'Xidmət və anbarsız məhsullar üçün anbar izləməsi tətbiq edilmir.'}>
        {tracksInventory ? inheritedItemFields.filter((field) => field.inventoryOnly).map(resolvedRow) : <DetailRow label="Anbar izləmə" value="Tətbiq edilmir" />}
      </ListGroup>
      <ListGroup title="İdentifikatorlar">
        <DetailRow label="SKU / Məhsul kodu" value={item.sku} copyValue={item.sku} />
        <DetailRow label="Barkod(lar)" value={item.barcodes?.join(', ')} copyValue={item.barcodes?.join(', ')} />
      </ListGroup>
      <ListGroup>
        <ListRow icon={<DeleteOutlined />} danger title="Elementi sil" onClick={onDelete} chevron={false} />
      </ListGroup>
    </MobileScreen>
  )
}

type InheritedField = (typeof inheritedItemFields)[number]

const accountingFields = inheritedItemFields.slice(1).filter((field) => !field.inventoryOnly)
const inventoryFields = inheritedItemFields.filter((field) => field.inventoryOnly)

const countDefined = (values: object | undefined, keys: string[]) =>
  keys.filter((key) => {
    const value = (values as Record<string, unknown> | undefined)?.[key]
    return value !== undefined && value !== null
  }).length

const overrideSummary = (count: number) => (count ? `${count} fərdi dəyər · qalanları qovluqdan irsən` : 'Hamısı qovluqdan irsən alınır')

interface ItemFormProps {
  folders: NomenclatureFolder[]
  folderOptions: Array<{ value: string; label: string }>
  initialValues: Partial<ItemValues>
  editing: boolean
  onSave: (values: ItemValues) => void
}

function ItemForm({ folders, folderOptions, initialValues, editing, onSave }: ItemFormProps) {
  const { message } = useMobile()
  const [form] = Form.useForm<ItemValues>()
  const folderId = Form.useWatch('folderId', form) ?? initialValues.folderId
  const itemKind = Form.useWatch('itemKind', form)
  const accountingOverrides = Form.useWatch((values: ItemValues) => countDefined(values, accountingFields.map((field) => field.key)), form) ?? countDefined(initialValues, accountingFields.map((field) => field.key))
  const inventoryOverrides = Form.useWatch((values: ItemValues) => countDefined(values, inventoryFields.map((field) => field.key)), form) ?? countDefined(initialValues, inventoryFields.map((field) => field.key))
  const tracksInventory = inventoryTrackedKinds.includes(resolveItemKind({ folderId, itemKind }, folders))

  // Clearing a field returns it to the inherited value, which the picker names explicitly.
  const inheritedPicker = (field: InheritedField) => {
    const detail = resolveInheritedDetail(undefined, folders, folderId, field.getter, field.systemDefault)
    const inheritedLabel = detail.value ? `İrsiyyət: ${optionLabel(field.options, detail.value)} (${detail.sourceLabel})` : 'İrsiyyət: təyin edilməyib'
    return (
      <Form.Item key={field.key} name={field.key} label={field.label}>
        <PickerField title={field.label} placeholder={inheritedLabel} clearLabel={inheritedLabel} options={field.options} />
      </Form.Item>
    )
  }

  const submit = async () => {
    try {
      onSave(await form.validateFields())
    } catch (error) {
      const first = (error as { errorFields?: Array<{ name: Array<string | number> }> }).errorFields?.[0]
      if (!first) return
      form.scrollToField(first.name, { block: 'center' })
      message.error('Qeyd olunan sahələri düzəldin')
    }
  }

  return (
    <FormSheet title={editing ? 'Elementi redaktə et' : 'Yeni element'} form={form} onSave={submit}>
      <Form form={form} layout="vertical" requiredMark="optional" initialValues={initialValues} className="fsm-form">
        <FormGroup title="Əsas məlumatlar">
          <Form.Item name="name" label="Ad" rules={[{ required: true, message: 'Elementin adını daxil edin' }]}><Input placeholder="Məsələn, Günəbaxan yağı 1L" /></Form.Item>
          <Form.Item name="folderId" label="Qovluq" rules={[{ required: true, message: 'Elementin qovluğunu seçin' }]}><PickerField title="Qovluq seçin" placeholder="Qovluq seçin" options={folderOptions} /></Form.Item>
          <Form.Item name="status" label="Status" rules={[{ required: true, message: 'Statusu seçin' }]}><SegmentedField aria-label="Status" options={recordStatusOptions} /></Form.Item>
          {inheritedPicker(inheritedItemFields[0])}
        </FormGroup>
        <FormGroup title="Növ və mühasibat" description="Boş saxlanılan sahələr qovluqdan və ya sistem standartından götürülür." collapsible={{ summary: overrideSummary(accountingOverrides) }}>
          {accountingFields.map(inheritedPicker)}
        </FormGroup>
        {tracksInventory && (
          <FormGroup title="Anbar icazələri" collapsible={{ summary: overrideSummary(inventoryOverrides) }}>
            {inventoryFields.map(inheritedPicker)}
          </FormGroup>
        )}
        <FormGroup title="İdentifikatorlar (istəyə bağlı)">
          <Form.Item name="sku" label="SKU / Məhsul kodu"><Input autoCapitalize="characters" autoCorrect="off" spellCheck={false} placeholder="Məsələn, FIN-001" /></Form.Item>
          <Form.Item name="barcodes" label="Barkod(lar)"><Select mode="tags" placeholder="Barkod daxil edin" tokenSeparators={[',', ' ']} /></Form.Item>
        </FormGroup>
      </Form>
    </FormSheet>
  )
}

interface FolderFormProps {
  folders: NomenclatureFolder[]
  editing?: NomenclatureFolder
  initialValues: Partial<FolderValues>
  onSave: (values: FolderValues) => void
  onDelete?: () => void
}

function FolderForm({ folders, editing, initialValues, onSave, onDelete }: FolderFormProps) {
  const { message } = useMobile()
  const [form] = Form.useForm<FolderValues>()
  const defaultKeys = folderDefaultFields.map((field) => field.key)
  const definedDefaults = Form.useWatch((values: FolderValues) => countDefined(values, defaultKeys), form) ?? countDefined(initialValues, defaultKeys)
  const excluded = editing ? collectDescendantIds(folders, editing.id) : []
  const parentOptions = folders
    .filter((folder) => folder.status === 'active' && !excluded.includes(folder.id))
    .map((folder) => ({ value: folder.id, label: folderChain(folders, folder.id).reverse().map((item) => item.name).join(' / ') }))

  const submit = async () => {
    try {
      onSave(await form.validateFields())
    } catch (error) {
      const first = (error as { errorFields?: Array<{ name: Array<string | number> }> }).errorFields?.[0]
      if (!first) return
      form.scrollToField(first.name, { block: 'center' })
      message.error('Qeyd olunan sahələri düzəldin')
    }
  }

  return (
    <FormSheet title={editing ? 'Qovluğu redaktə et' : 'Yeni qovluq'} form={form} onSave={submit}>
      <Form form={form} layout="vertical" requiredMark="optional" initialValues={initialValues} className="fsm-form">
        <FormGroup title="Əsas məlumatlar">
          <Form.Item name="name" label="Ad" rules={[{ required: true, message: 'Qovluğun adını daxil edin' }]}><Input placeholder="Məsələn, Hazır məhsullar" /></Form.Item>
          <DetailRow label="Kod" value={editing?.code ?? 'Avtomatik yaradılacaq'} />
          <Form.Item name="parentId" label="Ana qovluq"><PickerField title="Ana qovluq" placeholder="Kök səviyyə" clearLabel="Kök səviyyə" options={parentOptions} /></Form.Item>
          <Form.Item name="status" label="Status" rules={[{ required: true, message: 'Statusu seçin' }]}><SegmentedField aria-label="Status" options={recordStatusOptions} /></Form.Item>
        </FormGroup>
        <FormGroup
          title="Standart dəyərlər"
          description="Bu qovluqdakı elementlər boş sahələr üçün bu dəyərləri irsən alır."
          collapsible={{ summary: definedDefaults ? `${definedDefaults} dəyər təyin edilib` : 'Ana qovluqdan irsən alınır' }}
        >
          {folderDefaultFields.map((field) => (
            <Form.Item key={field.key} name={field.key} label={field.label}>
              <PickerField title={field.label} placeholder="Ana qovluqdan irsən" clearLabel="Ana qovluqdan irsən" options={field.options} />
            </Form.Item>
          ))}
        </FormGroup>
        {onDelete && <Button danger block size="large" icon={<DeleteOutlined />} className="fsm-danger-button" onClick={onDelete}>Qovluğu sil</Button>}
      </Form>
    </FormSheet>
  )
}

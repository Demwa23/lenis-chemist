import { ChevronDown, ChevronUp, Pencil, Plus, Tags, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { CategoryIcon, categoryIcons } from '../components/CategoryIcon'
import { EmptyState, ErrorState, Spinner } from '../components/States'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { deleteCategory, fetchAllProducts, fetchCategories, saveCategory, type CategoryInput } from '../lib/api'
import { slugify } from '../lib/format'
import type { Category } from '../lib/types'
import { ConfirmDialog, PageHeader, Toggle, useToast } from './ui'

const blank: CategoryInput = { name: '', slug: '', description: '', icon: 'pill', sort_order: 0, is_active: true }

export default function CategoriesAdmin() {
  useDocumentTitle('Categories')
  const toast = useToast()
  const cats = useAsync(() => fetchCategories(true))
  const products = useAsync(fetchAllProducts)
  const [editing, setEditing] = useState<{ id?: string; form: CategoryInput } | null>(null)
  const [slugTouched, setSlugTouched] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [toDelete, setToDelete] = useState<Category | null>(null)
  const [deleting, setDeleting] = useState(false)

  const count = (id: string) => products.data?.filter((p) => p.category_id === id).length ?? 0
  const list = cats.data ?? []

  function startNew() {
    setEditing({ form: { ...blank, sort_order: (list.at(-1)?.sort_order ?? 0) + 1 } })
    setSlugTouched(false)
    setError('')
  }
  function startEdit(c: Category) {
    setEditing({ id: c.id, form: { name: c.name, slug: c.slug, description: c.description ?? '', icon: c.icon ?? 'pill', sort_order: c.sort_order, is_active: c.is_active } })
    setSlugTouched(true)
    setError('')
  }
  function setField<K extends keyof CategoryInput>(k: K, v: CategoryInput[K]) {
    setEditing((e) => {
      if (!e) return e
      const form = { ...e.form, [k]: v }
      if (k === 'name' && !slugTouched) form.slug = slugify(String(v))
      return { ...e, form }
    })
  }

  async function submit(ev: FormEvent) {
    ev.preventDefault()
    if (!editing) return
    const { form } = editing
    if (!form.name.trim()) return setError('Enter a category name.')
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(form.slug)) return setError('Web address: lowercase letters, numbers and dashes only.')
    setSaving(true)
    setError('')
    try {
      await saveCategory({ ...form, name: form.name.trim(), description: form.description?.trim() || null }, editing.id)
      toast('success', editing.id ? 'Category updated.' : 'Category created.')
      setEditing(null)
      cats.reload()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save.')
    } finally {
      setSaving(false)
    }
  }

  async function swap(i: number, dir: -1 | 1) {
    const a = list[i], b = list[i + dir]
    if (!a || !b) return
    try {
      // Use index-based orders so equal sort values still move.
      await Promise.all([
        saveCategory({ ...strip(a), sort_order: i + dir }, a.id),
        saveCategory({ ...strip(b), sort_order: i }, b.id),
      ])
      cats.reload()
    } catch (e) {
      toast('error', e instanceof Error ? e.message : 'Could not reorder.')
    }
  }

  async function confirmDelete() {
    if (!toDelete) return
    setDeleting(true)
    try {
      await deleteCategory(toDelete.id)
      toast('success', `“${toDelete.name}” deleted.`)
      setToDelete(null)
      cats.reload()
      products.reload()
    } catch (e) {
      toast('error', e instanceof Error ? e.message : 'Could not delete.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <PageHeader title="Categories" description="Group products so customers can browse easily." actions={<button type="button" onClick={startNew} className="btn-primary"><Plus className="h-4 w-4" /> New category</button>} />

      {editing && (
        <form onSubmit={submit} className="card mb-6 space-y-4 p-5 sm:p-6 animate-fade-in" noValidate>
          <h2 className="font-sans text-base font-semibold text-ink">{editing.id ? 'Edit category' : 'New category'}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block"><span className="label">Name *</span><input value={editing.form.name} onChange={(e) => setField('name', e.target.value)} className="input" autoFocus placeholder="e.g. Vitamins & Supplements" /></label>
            <label className="block"><span className="label">Web address</span><input value={editing.form.slug} onChange={(e) => { setSlugTouched(true); setField('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/-+/g, '-')) }} className="input" /></label>
          </div>
          <label className="block"><span className="label">Description</span><input value={editing.form.description ?? ''} onChange={(e) => setField('description', e.target.value)} className="input" maxLength={200} placeholder="One sentence shown on the categories page" /></label>
          <div>
            <span className="label">Icon</span>
            <div className="flex flex-wrap gap-2">
              {Object.keys(categoryIcons).map((name) => (
                <button key={name} type="button" onClick={() => setField('icon', name)} aria-label={name} aria-pressed={editing.form.icon === name} className={`flex h-11 w-11 items-center justify-center rounded-xl border transition ${editing.form.icon === name ? 'border-forest-600 bg-forest-800 text-white' : 'border-stone-200 text-forest-700 hover:bg-mint-50'}`}>
                  <CategoryIcon name={name} className="h-5 w-5" />
                </button>
              ))}
            </div>
          </div>
          <Toggle checked={editing.form.is_active} onChange={(v) => setField('is_active', v)} label="Show on website" description="Hidden categories are not listed publicly. Their products remain visible in “All products”." />
          {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving && <Spinner className="h-4 w-4" />} Save category</button>
          </div>
        </form>
      )}

      {cats.error ? (
        <ErrorState message={cats.error.message} onRetry={cats.reload} />
      ) : cats.loading ? (
        <div className="flex justify-center py-20 text-forest-700"><Spinner className="h-8 w-8" /></div>
      ) : list.length === 0 ? (
        <EmptyState icon={<Tags className="h-6 w-6" />} title="No categories yet" message="Create categories like “Pain & Fever” or “Mother & Baby” to organise your products." action={<button type="button" onClick={startNew} className="btn-primary"><Plus className="h-4 w-4" /> New category</button>} />
      ) : (
        <ul className="card divide-y divide-stone-100">
          {list.map((c, i) => (
            <li key={c.id} className="flex items-center gap-3 p-4">
              <div className="flex flex-col">
                <button type="button" onClick={() => swap(i, -1)} disabled={i === 0} className="rounded p-0.5 text-stone-400 hover:text-ink disabled:opacity-30" aria-label="Move up"><ChevronUp className="h-4 w-4" /></button>
                <button type="button" onClick={() => swap(i, 1)} disabled={i === list.length - 1} className="rounded p-0.5 text-stone-400 hover:text-ink disabled:opacity-30" aria-label="Move down"><ChevronDown className="h-4 w-4" /></button>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mint-100 text-forest-700"><CategoryIcon name={c.icon} className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink">{c.name} {!c.is_active && <span className="ml-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">Hidden</span>}</p>
                <p className="truncate text-xs text-stone-500">{count(c.id)} {count(c.id) === 1 ? 'product' : 'products'} · /categories/{c.slug}</p>
              </div>
              <button type="button" onClick={() => startEdit(c)} className="btn-ghost btn-sm" aria-label={`Edit ${c.name}`}><Pencil className="h-4 w-4" /></button>
              <button type="button" onClick={() => setToDelete(c)} className="btn-ghost btn-sm text-red-600 hover:bg-red-50" aria-label={`Delete ${c.name}`}><Trash2 className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete “${toDelete?.name}”?`}
        message={toDelete && count(toDelete.id) > 0 ? `${count(toDelete.id)} product(s) use this category. They will stay on the website without a category.` : 'This category will be removed.'}
        confirmLabel="Delete"
        danger
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  )
}

function strip(c: Category): CategoryInput {
  return { name: c.name, slug: c.slug, description: c.description, icon: c.icon, sort_order: c.sort_order, is_active: c.is_active }
}

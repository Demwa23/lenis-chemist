import { Archive, Inbox, Mail, MailOpen, Phone, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { EmptyState, ErrorState, Spinner } from '../components/States'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { deleteMessage, fetchMessages, updateMessage } from '../lib/api'
import { telLink } from '../lib/format'
import type { Message } from '../lib/types'
import { ConfirmDialog, PageHeader, useToast } from './ui'

const kindTone: Record<Message['kind'], string> = {
  enquiry: 'bg-brand-50 text-brand-800', feedback: 'bg-sky-50 text-sky-800', compliment: 'bg-emerald-50 text-emerald-800', complaint: 'bg-red-50 text-red-700',
}

export default function Messages() {
  useDocumentTitle('Messages')
  const toast = useToast()
  const { data, error, loading, reload } = useAsync(fetchMessages)
  const [tab, setTab] = useState<'inbox' | 'archived'>('inbox')
  const [openId, setOpenId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<Message | null>(null)
  const [busy, setBusy] = useState(false)
  const rows = useMemo(() => (data ?? []).filter((m) => (tab === 'archived' ? m.status === 'archived' : m.status !== 'archived')), [data, tab])

  async function mark(m: Message, status: Message['status']) {
    try { await updateMessage(m.id, status); reload() } catch (e) { toast('error', (e as Error).message) }
  }
  function toggle(m: Message) {
    setOpenId(openId === m.id ? null : m.id)
    if (m.status === 'new') mark(m, 'read')
  }
  async function remove() {
    if (!deleting) return
    setBusy(true)
    try { await deleteMessage(deleting.id); setDeleting(null); reload() } catch (e) { toast('error', (e as Error).message) } finally { setBusy(false) }
  }

  return (
    <>
      <PageHeader title="Messages" description="Enquiries, feedback and complaints sent from the Contact page." />
      <div className="mb-4 flex gap-2">
        {(['inbox', 'archived'] as const).map((t) => <button key={t} type="button" onClick={() => setTab(t)} className={`chip py-2 capitalize ${tab === t ? 'bg-brand-700 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>{t}</button>)}
      </div>
      {loading ? <div className="py-16 text-center text-brand-700"><Spinner className="mx-auto h-7 w-7" /></div> : error ? <ErrorState message={error.message} onRetry={reload} /> : rows.length === 0 ? (
        <EmptyState icon={<Inbox className="h-6 w-6" />} title={tab === 'inbox' ? 'Inbox is empty' : 'Nothing archived'} message="Messages from the website appear here." />
      ) : (
        <ul className="card divide-y divide-slate-100">
          {rows.map((m) => (
            <li key={m.id}>
              <button type="button" onClick={() => toggle(m)} className="flex w-full items-start gap-4 px-5 py-4 text-left hover:bg-mist/60">
                {m.status === 'new' ? <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" /> : <MailOpen className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />}
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2"><span className={`truncate ${m.status === 'new' ? 'font-bold text-brand-950' : 'font-medium text-slate-700'}`}>{m.name}</span><span className={`chip capitalize ${kindTone[m.kind]}`}>{m.kind}</span></span>
                  <span className="mt-0.5 block truncate text-sm text-slate-500">{m.subject ? `${m.subject} — ` : ''}{m.body}</span>
                </span>
                <span className="shrink-0 text-xs text-slate-400">{new Date(m.created_at).toLocaleDateString('en-KE', { day: 'numeric', month: 'short' })}</span>
              </button>
              {openId === m.id && (
                <div className="border-t border-slate-100 bg-mist/50 px-5 py-4 animate-fade-in">
                  <p className="whitespace-pre-line text-sm leading-6 text-slate-700">{m.body}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {m.phone && <a href={telLink(m.phone) ?? '#'} className="btn-secondary btn-sm"><Phone className="h-4 w-4" /> {m.phone}</a>}
                    {m.email && <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject ?? 'Your message'}`)}`} className="btn-secondary btn-sm"><Mail className="h-4 w-4" /> Reply by email</a>}
                    <button type="button" className="btn-ghost btn-sm" onClick={() => mark(m, m.status === 'archived' ? 'read' : 'archived')}><Archive className="h-4 w-4" /> {m.status === 'archived' ? 'Move to inbox' : 'Archive'}</button>
                    <button type="button" className="btn-ghost btn-sm text-red-600 hover:bg-red-50" onClick={() => setDeleting(m)}><Trash2 className="h-4 w-4" /> Delete</button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog open={!!deleting} title="Delete this message?" message="It will be permanently removed." confirmLabel="Delete" danger busy={busy} onConfirm={remove} onCancel={() => setDeleting(null)} />
    </>
  )
}

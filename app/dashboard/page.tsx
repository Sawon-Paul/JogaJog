'use client'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { MessageCircle, Search } from 'lucide-react'
import { Avatar } from '@/components/Avatar'
import { PERSON, useChat } from '@/components/ChatProvider'
import { nameOf, safeSearch, type Person } from '@/lib/chat'
import { createClient } from '@/utils/supabase/client'

const Row = ({ person, online, children }: { person: Person; online?: boolean; children: React.ReactNode }) => (
  <li className="flex items-center gap-3 border-b border-edge py-3 last:border-0"><Avatar person={person} online={online} /><span className="min-w-0 flex-1 truncate text-lg font-semibold">{nameOf(person)}</span><span className="flex shrink-0 gap-2">{children}</span></li>
)

export default function PeoplePage() {
  const { me, friends, incoming, sent, online, status, reload } = useChat(), supabase = useMemo(() => createClient(), [])
  const [text, setText] = useState(''), [found, setFound] = useState<Person[] | null>(null), [busy, setBusy] = useState(''), [note, setNote] = useState('')

  const search = async (e: React.FormEvent) => {
    e.preventDefault(); const email = text.trim().toLowerCase(), q = safeSearch(text)
    if (q.length < 2) return setNote('Type at least two letters.')
    setBusy('search'); setNote('')
    // Names match in part. An email has to match in full, and the database never shows anyone's address.
    const people = () => supabase.from('profiles').select(PERSON).neq('id', me.id).limit(10)
    const byEmail = /^\S+@\S+\.\S+$/.test(email)
    let { data, error } = await (byEmail ? supabase.rpc('find_by_email', { address: email }) : people().ilike('full_name', `%${q}%`))
    if (error?.code === 'PGRST202') ({ data, error } = await people().eq('email', email)) // supabase/updates hasn't been run yet
    setBusy(''); if (error) return setNote("Search didn't work. Please try again."); setFound((data as Person[]).filter((p) => p.id !== me.id))
  }
  const act = async (key: string, work: () => PromiseLike<{ error: unknown }>, done: string) => { setBusy(key); setNote(''); const { error } = await work(); await reload(); setBusy(''); setNote(error ? "That didn't work. Please try again." : done) }
  const add = (p: Person) => act(p.id, () => supabase.from('friends').insert({ user_id_1: me.id, user_id_2: p.id, status: 'pending' }), `Request sent to ${nameOf(p)}`)
  const accept = (p: Person, row: string) => act(row, () => supabase.from('friends').update({ status: 'accepted' }).eq('id', row), `You and ${nameOf(p)} are now friends`)
  const drop = (row: string, done: string) => act(row, () => supabase.from('friends').delete().eq('id', row), done)
  const chat = (p: Person) => <Link className="btn btn-plain" href={`/dashboard/chat?with=${p.id}`} aria-label={`Message ${nameOf(p)}`}><MessageCircle size={18} aria-hidden /><span className="hidden sm:inline">Message</span></Link>
  const sorted = [...friends].sort((a, b) => Number(online.has(b.id)) - Number(online.has(a.id)) || nameOf(a).localeCompare(nameOf(b)))

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-8 sm:px-8">
      <h1 className="text-4xl">People</h1>
      <form onSubmit={search} className="flex gap-2"><label className="flex-1"><span className="sr-only">Name or full email address</span><input type="search" className="field" placeholder="Name or full email address" value={text} onChange={(e) => { setText(e.target.value); if (!e.target.value) setFound(null) }} /></label><button className="btn" disabled={busy === 'search'}><Search size={19} aria-hidden /> Find</button></form>
      <p role="status" className={note ? 'rounded-lg border-l-4 border-teal bg-panel px-4 py-3 font-semibold' : 'sr-only'}>{note}</p>
      {found && <section><h2 className="mb-2 text-2xl">Search results</h2>
        {found.length ? <ul className="panel px-4">{found.map((p) => { const friend = friends.some((f) => f.id === p.id), asked = incoming.find((r) => r.id === p.id); return <Row key={p.id} person={p}>
          {friend ? chat(p) : asked ? <button className="btn" disabled={!!busy} onClick={() => accept(p, asked.rowId)}>Accept</button> : sent[p.id] ? <button className="btn btn-plain" disabled={!!busy} onClick={() => drop(sent[p.id], 'Request cancelled')}>Cancel request</button> : <button className="btn" disabled={!!busy} onClick={() => add(p)}>Add friend</button>}
        </Row> })}</ul> : <p className="text-soft">Nobody found. Check the spelling, or ask for the email they signed up with.</p>}
      </section>}
      {incoming.length > 0 && <section><h2 className="mb-2 text-2xl">Friend requests</h2><ul className="panel border-pink px-4">{incoming.map((p) => <Row key={p.rowId} person={p}><button className="btn" disabled={!!busy} onClick={() => accept(p, p.rowId)} aria-label={`Accept ${nameOf(p)}`}>Accept</button><button className="btn btn-plain" disabled={!!busy} onClick={() => drop(p.rowId, 'Request declined')} aria-label={`Decline ${nameOf(p)}`}>Decline</button></Row>)}</ul></section>}
      <section><h2 className="mb-2 text-2xl">Friends</h2>
        {status === 'failed' ? <div role="alert" className="panel p-6"><p className="mb-3">Your friends didn&rsquo;t load.</p><button className="btn" onClick={() => reload()}>Try again</button></div>
          : status === 'loading' ? <p role="status" className="text-soft">Loading friends…</p>
          : sorted.length ? <ul className="panel px-4">{sorted.map((f) => <Row key={f.id} person={f} online={online.has(f.id)}>{chat(f)}<button className="btn btn-plain" disabled={!!busy} aria-label={`Remove ${nameOf(f)}`} onClick={() => confirm(`Remove ${nameOf(f)} from your friends?`) && drop(f.rowId, `${nameOf(f)} removed`)}>Remove</button></Row>)}</ul>
          : <p className="panel p-6 text-soft">No friends here yet. Search for someone above to send your first request.</p>}
      </section>
    </div>
  )
}

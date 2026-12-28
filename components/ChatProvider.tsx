'use client'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { RealtimeChannel } from '@supabase/supabase-js'
import { createClient } from '@/utils/supabase/client'
import type { Friend, Message, Person } from '@/lib/chat'

type Row = { id: string; user_id_1: string; user_id_2: string; status: string }
type Listener = (m: Message) => void
type Value = {
  me: Person; setMe: (p: Person) => void; friends: Friend[]; incoming: (Person & { rowId: string })[]; sent: Record<string, string>
  online: Set<string>; typing: Set<string>; status: 'loading' | 'ready' | 'failed'; connected: boolean; unread: number
  reload: () => Promise<void>; onMessage: (fn: Listener) => () => void; tellTyping: (to: string) => void
  markRead: (friendId: string) => Promise<void>; setOpenChat: (id: string | null) => void; touch: (m: Message) => void
}
const Ctx = createContext<Value | null>(null)
export const useChat = () => useContext(Ctx)!
export const PERSON = 'id, full_name, avatar_url' // never load phone numbers, birth dates or emails of other people

/** One live connection for the whole app, so changing page or chat never drops it. */
export function ChatProvider({ me: first, children }: { me: Person; children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), [])
  const [me, setMe] = useState(first), [friends, setFriends] = useState<Friend[]>([]), [incoming, setIncoming] = useState<Value['incoming']>([]), [sent, setSent] = useState<Record<string, string>>({})
  const [online, setOnline] = useState(new Set<string>()), [typing, setTyping] = useState(new Set<string>()), [status, setStatus] = useState<Value['status']>('loading'), [connected, setConnected] = useState(true)
  const listeners = useRef(new Set<Listener>()), openChat = useRef<string | null>(null), typingChannel = useRef<RealtimeChannel | null>(null), timers = useRef(new Map<string, ReturnType<typeof setTimeout>>()), friendIds = useRef(new Set<string>())
  const id = first.id

  const reload = useCallback(async () => {
    const { data: rows, error } = await supabase.from('friends').select('id, user_id_1, user_id_2, status').or(`user_id_1.eq.${id},user_id_2.eq.${id}`)
    if (error) return setStatus((s) => (s === 'ready' ? s : 'failed'))
    const other = (r: Row) => (r.user_id_1 === id ? r.user_id_2 : r.user_id_1), ids = rows.map(other)
    const [people, unread, recent] = await Promise.all([
      ids.length ? supabase.from('profiles').select(PERSON).in('id', ids) : { data: [] as Person[] },
      supabase.from('messages').select('sender_id').eq('receiver_id', id).eq('is_read', false).limit(1000),
      supabase.from('messages').select('*').or(`sender_id.eq.${id},receiver_id.eq.${id}`).order('created_at', { ascending: false }).limit(300),
    ])
    const byId = new Map((people.data as Person[] | null ?? []).map((p) => [p.id, p])), person = (r: Row): Person => byId.get(other(r)) ?? { id: other(r), full_name: null, avatar_url: null }
    const list = (rows as Row[]).filter((r) => r.status === 'accepted').map((r) => ({
      ...person(r), rowId: r.id, unread: (unread.data ?? []).filter((m) => m.sender_id === other(r)).length,
      last: (recent.data as Message[] | null ?? []).find((m) => m.sender_id === other(r) || m.receiver_id === other(r)),
    }))
    friendIds.current = new Set(list.map((f) => f.id))
    setFriends(list)
    setIncoming((rows as Row[]).filter((r) => r.status === 'pending' && r.user_id_2 === id).map((r) => ({ ...person(r), rowId: r.id })))
    setSent(Object.fromEntries((rows as Row[]).filter((r) => r.status === 'pending' && r.user_id_1 === id).map((r) => [r.user_id_2, r.id])))
    setStatus('ready')
  }, [supabase, id])

  const touch = useCallback((m: Message) => setFriends((all) => all.map((f) => (f.id === m.sender_id || f.id === m.receiver_id) && (!f.last || f.last.id === m.id || Date.parse(m.created_at) >= Date.parse(f.last.created_at)) ? { ...f, last: m } : f)), [])
  const markRead = useCallback(async (friendId: string) => {
    setFriends((all) => all.map((f) => (f.id === friendId ? { ...f, unread: 0 } : f)))
    await supabase.from('messages').update({ is_read: true }).eq('sender_id', friendId).eq('receiver_id', id).eq('is_read', false)
  }, [supabase, id])

  useEffect(() => {
    const running = timers.current
    const stopTyping = (who: string) => setTyping((t) => { const n = new Set(t); n.delete(who); return n })
    const receive = ({ new: row }: { new: unknown }) => {
      const m = row as Message
      touch(m); listeners.current.forEach((fn) => fn(m))
      if (m.receiver_id !== id || m.is_read) return
      stopTyping(m.sender_id)
      if (openChat.current === m.sender_id && document.visibilityState === 'visible') return void markRead(m.sender_id)
      setFriends((all) => all.map((f) => (f.id === m.sender_id ? { ...f, unread: f.unread + 1 } : f)))
    }
    const change = ({ new: row }: { new: unknown }) => { const m = row as Message; touch(m); listeners.current.forEach((fn) => fn(m)) }
    const base = { schema: 'public', table: 'messages' }
    let wasDown = false
    const feed = supabase.channel(`user-${id}`)
      .on('postgres_changes', { ...base, event: 'INSERT', filter: `receiver_id=eq.${id}` }, receive)
      .on('postgres_changes', { ...base, event: 'INSERT', filter: `sender_id=eq.${id}` }, change)
      .on('postgres_changes', { ...base, event: 'UPDATE', filter: `sender_id=eq.${id}` }, change)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'friends' }, () => void reload())
      .subscribe((s) => { const up = s === 'SUBSCRIBED'; if (s !== 'CLOSED') setConnected(up); if (up) { void reload(); if (wasDown) dispatchEvent(new Event('chat-reconnected')); wasDown = false } else if (s !== 'CLOSED') wasDown = true })
    const presence = supabase.channel('online-users', { config: { presence: { key: id } } })
    presence.on('presence', { event: 'sync' }, () => setOnline(new Set(Object.values(presence.presenceState<{ user_id: string }>()).flat().map((p) => p.user_id))))
      .subscribe((s) => { if (s === 'SUBSCRIBED') void presence.track({ user_id: id }) })
    const typed = supabase.channel('typing')
    typed.on('broadcast', { event: 'typing' }, ({ payload }) => {
      if (payload.to !== id || !friendIds.current.has(payload.from)) return
      setTyping((t) => new Set(t).add(payload.from)); clearTimeout(running.get(payload.from)); running.set(payload.from, setTimeout(() => stopTyping(payload.from), 3500))
    }).subscribe()
    typingChannel.current = typed
    return () => { [feed, presence, typed].forEach((c) => void supabase.removeChannel(c)); running.forEach(clearTimeout) }
  }, [supabase, id, reload, touch, markRead])

  const unread = friends.reduce((n, f) => n + f.unread, 0)
  const tellTyping = useCallback((to: string) => void typingChannel.current?.send({ type: 'broadcast', event: 'typing', payload: { from: id, to } }), [id])
  const onMessage = useCallback((fn: Listener) => { listeners.current.add(fn); return () => void listeners.current.delete(fn) }, [])
  const setOpenChat = useCallback((v: string | null) => { openChat.current = v }, [])
  return <Ctx.Provider value={{ me, setMe, friends, incoming, sent, online, typing, status, connected, unread, reload, onMessage, tellTyping, markRead, setOpenChat, touch }}>{children}</Ctx.Provider>
}

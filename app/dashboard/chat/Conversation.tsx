'use client'
import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Check, CheckCheck, Clock, Search, SendHorizontal, X } from 'lucide-react'
import { Avatar } from '@/components/Avatar'
import { useChat } from '@/components/ChatProvider'
import { dayLabel, linkParts, mergeMessage, nameOf, timeLabel, type Friend, type Message } from '@/lib/chat'
import { createClient } from '@/utils/supabase/client'

const PAGE = 40
export default function Conversation({ friend }: { friend: Friend }) {
  const { me, online, typing, onMessage, tellTyping, markRead, setOpenChat, touch } = useChat(), supabase = useMemo(() => createClient(), [])
  const [messages, setMessages] = useState<Message[] | null>(null), [more, setMore] = useState(false), [failed, setFailed] = useState(false)
  const [text, setText] = useState(() => sessionStorage.getItem(`draft-${friend.id}`) ?? ''), [find, setFind] = useState<string | null>(null)
  const box = useRef<HTMLDivElement>(null), stick = useRef(true), oldHeight = useRef(0), typedAt = useRef(0), input = useRef<HTMLTextAreaElement>(null)
  const fid = friend.id, name = nameOf(friend)

  const load = useCallback(async (before?: string) => {
    let q = supabase.from('messages').select('*').or(`and(sender_id.eq.${me.id},receiver_id.eq.${fid}),and(sender_id.eq.${fid},receiver_id.eq.${me.id})`).order('created_at', { ascending: false }).limit(PAGE)
    if (before) q = q.lt('created_at', before)
    const { data, error } = await q
    if (error) return setFailed(true)
    if (before) oldHeight.current = box.current?.scrollHeight ?? 0
    setFailed(false); setMessages((old) => (data as Message[]).reduce(mergeMessage, old ?? [])); if (before || data.length < PAGE) setMore(data.length === PAGE); else setMore(true)
  }, [supabase, me.id, fid])

  useEffect(() => {
    setOpenChat(fid); void load(); void markRead(fid) // eslint-disable-line react-hooks/set-state-in-effect -- loads this chat when it opens
    const again = () => { void load(); void markRead(fid) }, seen = () => { if (document.visibilityState === 'visible') void markRead(fid) }
    const off = onMessage((m) => { if (m.sender_id === fid || m.receiver_id === fid) setMessages((l) => mergeMessage(l ?? [], m)) })
    addEventListener('chat-reconnected', again); document.addEventListener('visibilitychange', seen)
    return () => { off(); setOpenChat(null); removeEventListener('chat-reconnected', again); document.removeEventListener('visibilitychange', seen) }
  }, [fid, load, markRead, onMessage, setOpenChat])
  useLayoutEffect(() => {
    const el = box.current; if (!el) return
    if (oldHeight.current) { el.scrollTop += el.scrollHeight - oldHeight.current; oldHeight.current = 0 } else if (stick.current) el.scrollTop = el.scrollHeight
  }, [messages, typing])
  useEffect(() => { if (text) sessionStorage.setItem(`draft-${fid}`, text); else sessionStorage.removeItem(`draft-${fid}`) }, [text, fid])

  const send = async (content: string, retry?: Message) => {
    const temp: Message = { id: retry?.id ?? `sending-${crypto.randomUUID()}`, sender_id: me.id, receiver_id: fid, content, is_read: false, created_at: new Date().toISOString(), state: 'sending' }
    stick.current = true; setMessages((l) => mergeMessage(l ?? [], temp))
    const { data, error } = await supabase.from('messages').insert({ sender_id: me.id, receiver_id: fid, content, is_read: false }).select().single()
    if (error) return setMessages((l) => l!.map((m) => (m.id === temp.id ? { ...m, state: 'failed' } : m)))
    setMessages((l) => mergeMessage(l!.filter((m) => m.id !== temp.id), data)); touch(data)
  }
  const submit = (e?: React.FormEvent) => { e?.preventDefault(); const t = text.trim(); if (!t) return; setText(''); typedAt.current = 0; void send(t); input.current?.focus() }
  const type = (v: string) => { setText(v); if (v && Date.now() - typedAt.current > 2000) { typedAt.current = Date.now(); tellTyping(fid) } }
  const shown = (messages ?? []).filter((m) => !find || m.content.toLowerCase().includes(find.toLowerCase()))

  return (
    <>
      <header className="flex items-center gap-3 border-b border-edge px-3 py-2">
        <Link href="/dashboard/chat" className="icon-btn lg:hidden" aria-label="Back to chats"><ArrowLeft /></Link>
        <Avatar person={friend} online={online.has(fid)} /><div className="min-w-0 flex-1"><h2 className="truncate text-xl">{name}</h2><p className="text-sm leading-tight text-soft">{typing.has(fid) ? 'typing…' : online.has(fid) ? 'Online' : 'Offline'}</p></div>
        <button className="icon-btn" aria-label={find === null ? 'Search this chat' : 'Close search'} onClick={() => setFind(find === null ? '' : null)}>{find === null ? <Search size={20} /> : <X size={20} />}</button>
      </header>
      {find !== null && <div className="border-b border-edge p-3"><label><span className="sr-only">Search the messages loaded here</span><input autoFocus type="search" className="field" placeholder="Search the messages loaded here" value={find} onChange={(e) => setFind(e.target.value)} /></label></div>}
      <div ref={box} tabIndex={0} role="log" aria-label={`Messages with ${name}`} className="flex-1 overflow-y-auto px-4 py-4" onScroll={(e) => { const el = e.currentTarget; stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120 }}>
        {failed && <p role="alert" className="mb-3 text-center">These messages didn&rsquo;t load. <button className="font-semibold text-teal underline" onClick={() => load()}>Try again</button></p>}
        {!messages && !failed && <p className="text-center text-soft">Loading messages…</p>}
        {more && find === null && <p className="mb-3 text-center"><button className="btn btn-plain" onClick={() => load(messages![0].created_at)}>Show older messages</button></p>}
        {messages && !shown.length && <p className="mt-10 text-center text-soft">{find ? 'No messages match.' : `This is the start of your chat with ${name}.`}</p>}
        {shown.map((m, i) => {
          const mine = m.sender_id === me.id, prev = shown[i - 1], newDay = !prev || dayLabel(prev.created_at) !== dayLabel(m.created_at), joined = !newDay && prev.sender_id === m.sender_id
          return (
            <Fragment key={m.id}>
              {newDay && <p className="my-4 text-center text-sm font-semibold text-soft">{dayLabel(m.created_at)}</p>}
              <div className={`flex ${mine ? 'justify-end' : ''} ${joined ? 'mt-1' : 'mt-3'}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-lg leading-snug sm:max-w-[70%] ${mine ? 'rounded-br-md bg-pink text-white' : 'rounded-bl-md bg-bubble'}`}>
                  <span className="sr-only">{mine ? 'You' : name}: </span>
                  <span className="whitespace-pre-wrap break-words">{linkParts(m.content).map((p, n) => (p.link ? <a key={n} href={p.text} target="_blank" rel="noreferrer nofollow" className="underline underline-offset-2">{p.text}</a> : p.text))}</span>
                  <span className={`ml-3 inline-flex items-center gap-1 align-bottom text-xs ${mine ? 'text-white' : 'text-soft'}`}>{timeLabel(m.created_at)}{mine && (m.state === 'sending' ? <Clock size={13} aria-label="Sending" /> : m.state === 'failed' ? null : m.is_read ? <CheckCheck size={15} aria-label="Read" /> : <Check size={15} aria-label="Sent" />)}</span>
                  {m.state === 'failed' && <button className="mt-1 block font-semibold underline" onClick={() => send(m.content, m)}>Not sent. Tap to try again</button>}
                </div>
              </div>
            </Fragment>)
        })}
        {typing.has(fid) && <div className="typing mt-3 w-fit rounded-2xl rounded-bl-md bg-bubble px-4 py-3" aria-hidden><i /><i /><i /></div>}
      </div>
      <form onSubmit={submit} className="flex items-end gap-2 border-t border-edge p-3">
        <label className="flex-1"><span className="sr-only">Message {name}</span><textarea ref={input} rows={1} maxLength={4000} className="field block max-h-40 resize-none [field-sizing:content] text-lg leading-snug" placeholder="Write a message" value={text} onChange={(e) => type(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && matchMedia('(pointer: fine)').matches) submit(e) }} /></label>
        <button className="btn px-4" disabled={!text.trim()} aria-label="Send"><SendHorizontal size={21} /></button>
      </form>
    </>
  )
}

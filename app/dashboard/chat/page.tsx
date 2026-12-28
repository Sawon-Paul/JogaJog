'use client'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Avatar } from '@/components/Avatar'
import { useChat } from '@/components/ChatProvider'
import { dayLabel, nameOf, timeLabel, type Friend } from '@/lib/chat'
import Conversation from './Conversation'

export default function ChatPage() {
  const { me, friends, online, typing, status, reload } = useChat(), router = useRouter(), openId = useSearchParams().get('with'), [find, setFind] = useState('')
  const open = friends.find((f) => f.id === openId), at = (f: Friend) => (f.last ? Date.parse(f.last.created_at) : 0)
  const list = friends.filter((f) => nameOf(f).toLowerCase().includes(find.toLowerCase())).sort((a, b) => at(b) - at(a) || nameOf(a).localeCompare(nameOf(b)))
  const when = (iso: string) => (dayLabel(iso) === 'Today' ? timeLabel(iso) : dayLabel(iso))
  return (
    <div className="flex h-full bg-panel">
      <h1 className="sr-only">Messages</h1>
      <section aria-label="Your chats" className={`${open ? 'hidden lg:flex' : 'flex'} w-full flex-col border-r border-edge lg:w-88`}>
        <div className="space-y-3 p-4"><h2 className="text-3xl">Chats</h2>{friends.length > 6 && <label><span className="sr-only">Find a chat</span><input type="search" className="field" placeholder="Find a chat" value={find} onChange={(e) => setFind(e.target.value)} /></label>}</div>
        {status === 'failed' ? <div role="alert" className="p-4"><p className="mb-3">Your chats didn&rsquo;t load.</p><button className="btn" onClick={() => reload()}>Try again</button></div>
          : status === 'loading' ? <p role="status" className="p-4 text-soft">Loading chats…</p>
          : !friends.length ? <div className="p-4"><p className="mb-4 text-soft">You need a friend to talk to. Find someone you know to get started.</p><Link className="btn" href="/dashboard">Find people</Link></div>
          : <ul className="flex-1 overflow-y-auto">{list.map((f) => (
            <li key={f.id}><button onClick={() => router.push(`/dashboard/chat?with=${f.id}`)} aria-current={f.id === openId ? 'true' : undefined} className="flex w-full items-center gap-3 border-l-4 border-transparent px-4 py-3 text-left hover:bg-hover aria-[current]:border-pink aria-[current]:bg-hover">
              <Avatar person={f} online={online.has(f.id)} size={48} />
              <span className="min-w-0 flex-1"><span className="flex justify-between gap-2"><strong className="truncate text-lg leading-tight">{nameOf(f)}</strong>{f.last && <small className="shrink-0 text-soft">{when(f.last.created_at)}</small>}</span>
                <span className="flex justify-between gap-2"><span className={`truncate ${f.unread ? 'font-semibold' : 'text-soft'}`}>{typing.has(f.id) ? 'typing…' : f.last ? `${f.last.sender_id === me.id ? 'You: ' : ''}${f.last.content}` : 'Say hello'}</span>{f.unread > 0 && <span className="min-w-6 rounded-full bg-pink px-1.5 text-center text-sm font-semibold leading-6 text-white">{f.unread}<span className="sr-only"> unread</span></span>}</span></span>
            </button></li>))}</ul>}
      </section>
      <section aria-label="Conversation" className={`${open ? 'flex' : 'hidden lg:flex'} min-w-0 flex-1 flex-col`}>
        {open ? <Conversation key={open.id} friend={open} /> : <div className="m-auto max-w-xs p-6 text-center"><p lang="bn" className="font-display text-5xl font-bold text-pink dark:text-marigold">কী খবর?</p><p className="mt-2 text-soft">Choose a chat to start talking.</p></div>}
      </section>
    </div>
  )
}

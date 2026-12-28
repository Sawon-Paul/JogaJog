'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LogOut, MessageCircle, Settings, Users } from 'lucide-react'
import { useChat } from './ChatProvider'

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname(), { unread, incoming, connected } = useChat()
  const tabs = [{ href: '/dashboard/chat', label: 'Chats', icon: MessageCircle, count: unread }, { href: '/dashboard', label: 'People', icon: Users, count: incoming.length }, { href: '/dashboard/profile', label: 'Account', icon: Settings, count: 0 }]
  const on = (href: string) => (href === '/dashboard' ? path === href : path.startsWith(href))
  return (
    <div className="flex h-dvh flex-col md:flex-row">
      {unread > 0 && <title>{`(${unread}) JogaJog`}</title>}
      <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50">Skip to content</a>
      <header className="order-last shrink-0 bg-ink text-white md:order-first md:flex md:w-56 md:flex-col">
        <div className="hidden bg-marigold px-5 pb-1 pt-4 md:block"><Link href="/dashboard/chat" lang="bn" aria-label="JogaJog" className="font-display text-3xl font-bold text-pink">যোগাযোগ</Link></div>
        <div className="trim hidden md:block" style={{ '--trim': '#ffc21c' } as React.CSSProperties} aria-hidden />
        <nav aria-label="Main" className="grid grid-cols-3 pb-[env(safe-area-inset-bottom)] md:mt-3 md:flex md:flex-1 md:flex-col md:gap-1 md:px-3">
          {tabs.map(({ href, label, icon: Icon, count }) => (
            <Link key={href} href={href} aria-current={on(href) ? 'page' : undefined} className="flex flex-col items-center gap-0.5 py-2 text-sm font-semibold focus-visible:outline-marigold aria-[current]:bg-white/15 md:flex-row md:gap-3 md:rounded-lg md:px-3 md:py-2.5 md:text-base hover:bg-white/10">
              <span className="relative"><Icon size={21} aria-hidden />{count > 0 && <span className="absolute -right-3 -top-2 min-w-5 rounded-full bg-marigold px-1 text-center text-xs leading-5 text-ink md:hidden">{count > 99 ? '99+' : count}</span>}</span>{label}
              {count > 0 && <span className="ml-auto hidden min-w-6 rounded-full bg-marigold px-1.5 text-center text-sm leading-6 text-ink md:block">{count > 99 ? '99+' : count}<span className="sr-only"> new</span></span>}
            </Link>))}
        </nav>
        <form action="/auth/signout" method="post" className="hidden p-3 md:block"><button className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 font-semibold hover:bg-white/10 focus-visible:outline-marigold"><LogOut size={20} aria-hidden /> Log out</button></form>
      </header>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {!connected && <p role="status" className="bg-marigold px-4 py-2 text-center font-semibold text-ink">Reconnecting. New messages will appear when you&rsquo;re back online.</p>}
        <main id="main" className="min-h-0 flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}

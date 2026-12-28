import { initial, nameOf, type Person } from '@/lib/chat'

export function Avatar({ person, online, size = 44 }: { person: Pick<Person, 'full_name' | 'avatar_url'>; online?: boolean; size?: number }) {
  return (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- small user pictures from storage */}
      {person.avatar_url ? <img src={person.avatar_url} alt="" width={size} height={size} className="size-full rounded-full object-cover" />
        : <span aria-hidden className="grid size-full place-items-center rounded-full bg-marigold font-display font-bold text-ink" style={{ fontSize: size * 0.42 }}>{initial(nameOf(person))}</span>}
      {online && <span className="absolute bottom-0 right-0 size-3.5 rounded-full border-2 border-panel bg-[#0b8a5c]"><span className="sr-only">Online</span></span>}
    </span>
  )
}

export type Person = { id: string; full_name: string | null; avatar_url: string | null }
export type Friend = Person & { rowId: string; unread: number; last?: Message }
export type Message = { id: string | number; sender_id: string; receiver_id: string; content: string; is_read: boolean; created_at: string; state?: 'sending' | 'failed' }

export const nameOf = (p?: Pick<Person, 'full_name'> | null) => p?.full_name?.trim() || 'Unnamed user'
export const initial = (name: string) => [...name.trim()][0]?.toUpperCase() ?? '?'

/** Search text goes inside a filter, so characters with a special meaning there are removed. */
export const safeSearch = (text: string) => text.replace(/[%_,()"\\*:]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60)

/** Adds a message, or replaces the copy already on screen. Always oldest first. A read message never goes back to unread. */
export function mergeMessage(list: Message[], next: Message): Message[] {
  const same = list.findIndex((m) => m.id === next.id || (m.state && !next.state && m.sender_id === next.sender_id && m.content === next.content))
  const out = same >= 0 ? list.map((m, i) => (i === same ? { ...next, state: next.state, is_read: next.is_read || (m.id === next.id && m.is_read) } : m)) : [...list, next]
  return out.sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))
}
export function dayLabel(iso: string, now = new Date()): string {
  const d = new Date(iso), start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const days = Math.round((start(now) - start(d)) / 864e5)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', ...(d.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }) })
}
export const timeLabel = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
/** Splits text so web addresses can become links. */
export const linkParts = (text: string) => text.split(/(https?:\/\/[^\s<>"]+[^\s<>".,!?)])/g).map((t, i) => ({ text: t, link: i % 2 === 1 })).filter((p) => p.text)

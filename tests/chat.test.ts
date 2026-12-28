import test from 'node:test'
import assert from 'node:assert/strict'
import { dayLabel, initial, linkParts, mergeMessage, safeSearch, type Message } from '../lib/chat.ts'
const msg = (id: string, at: string, more = {}): Message => ({ id, sender_id: 'a', receiver_id: 'b', content: id, is_read: false, created_at: at, ...more })

test('search text cannot change the filter', () => { assert.equal(safeSearch('a%,id.eq.(1)'), 'a id.eq. 1'); assert.equal(safeSearch('  রহিম  '), 'রহিম') })
test('messages stay in order without repeats', () => {
  let l = mergeMessage([msg('2', '2026-01-02T00:00:00Z')], msg('1', '2026-01-01T00:00:00Z')); assert.deepEqual(l.map((m) => m.id), ['1', '2'])
  l = mergeMessage(l, msg('2', '2026-01-02T00:00:00Z', { is_read: true })); assert.equal(l.length, 2); assert.equal(l[1].is_read, true)
})
test('the saved copy replaces the one being sent', () => {
  const l = mergeMessage([msg('tmp', '2026-01-01T00:00:00Z', { content: 'hi', state: 'sending' })], msg('9', '2026-01-01T00:00:01Z', { content: 'hi' }))
  assert.equal(l.length, 1); assert.equal(l[0].id, '9'); assert.equal(l[0].state, undefined)
})
test('a late reply cannot undo a read receipt', () => { const l = mergeMessage([msg('1', '2026-01-01T00:00:00Z', { is_read: true })], msg('1', '2026-01-01T00:00:00Z')); assert.equal(l[0].is_read, true) })
test('day names', () => { const now = new Date(2026, 5, 10, 1); assert.equal(dayLabel(new Date(2026, 5, 9, 23).toISOString(), now), 'Yesterday'); assert.equal(dayLabel(new Date(2025, 5, 9).toISOString(), now), '9 June 2025') })
test('links and initials', () => { assert.deepEqual(linkParts('see https://a.com/x. ok').map((p) => p.link), [false, true, false]); assert.equal(initial('রহিম'), 'র') })

// Sample people and messages for "npm run demo". Everyone's password is "demo1234", and every emailed code is 123456.
const u = (n) => `${String(n).repeat(8)}-0000-4000-8000-000000000000`
const people = [[1, 'Nadia Rahman', 'nadia'], [2, 'রফিক হাসান', 'rafiq'], [3, 'Tania Akter', 'tania'], [4, 'Arif Chowdhury', 'arif'], [5, 'Mitu Das', 'mitu'], [6, 'Sabbir Ahmed', 'sabbir']]
const ago = (min) => new Date(Date.now() - min * 6e4).toISOString()
const msg = (n, a, b, min, content, is_read = true) => ({ id: `m-${n}`, sender_id: u(a), receiver_id: u(b), content, is_read, created_at: ago(min) })
const friend = (n, a, b, status = 'accepted') => ({ id: `f-${n}`, user_id_1: u(a), user_id_2: u(b), status, created_at: ago(9999) })
const inRow = (r, id, a, b) => !!id && (r[a] === id || r[b] === id)
const old = Array.from({ length: 60 }, (_, i) => msg(`old${i}`, i % 2 ? 1 : 3, i % 2 ? 3 : 1, 20000 - i * 5, `Older message ${i + 1}`))

export default {
  hint: 'Log in as nadia@example.com or rafiq@example.com, password demo1234. Open two browsers to chat with yourself.',
  confirmEmail: true,
  hidden: { profiles: ['email', 'phone_number'] },
  rpc: { find_by_email: ({ address }, me, { db }) => (me ? db.profiles.filter((p) => p.email === address.trim().toLowerCase()).map(({ id, full_name, avatar_url }) => ({ id, full_name, avatar_url })) : []) },
  users: people.map(([n, full_name, name]) => ({ id: u(n), email: `${name}@example.com`, password: 'demo1234', user_metadata: { full_name, phone_number: '+880 1700-000000', dob: '2000-01-01' } })),
  defaults: { messages: { is_read: false }, friends: { status: 'pending' } },
  fks: { friends: { user_id_1: 'profiles', user_id_2: 'profiles' }, messages: { sender_id: 'profiles', receiver_id: 'profiles' } },
  onSignup: (user, api) => api.insert('profiles', { id: user.id, email: user.email, full_name: user.user_metadata.full_name, avatar_url: null }),
  rls: (table, row, user, op) => {
    if (!user) return false
    if (table === 'profiles') return op === 'select' || row.id === user.id
    if (table === 'friends') return op === 'insert' ? row.user_id_1 === user.id && row.status !== 'accepted' : op === 'update' ? row.user_id_2 === user.id : inRow(row, user.id, 'user_id_1', 'user_id_2')
    if (table === 'messages') return op === 'insert' ? row.sender_id === user.id : op === 'update' ? row.receiver_id === user.id : op === 'select' && inRow(row, user.id, 'sender_id', 'receiver_id')
    return false
  },
  tables: {
    profiles: people.map(([n, full_name, name]) => ({ id: u(n), full_name, email: `${name}@example.com`, phone_number: '+880 1700-000000', avatar_url: null, created_at: ago(99999) })),
    friends: [friend(1, 1, 2), friend(2, 3, 1), friend(3, 1, 4), friend(4, 5, 1, 'pending')],
    messages: [...old, msg(1, 2, 1, 1500, 'আজকে ক্লাস কয়টায়?'), msg(2, 1, 2, 1498, 'দশটায়। রুম বদলেছে, ৪০২ এ আসিস'), msg(3, 2, 1, 1490, 'ঠিক আছে, ধন্যবাদ!'), msg(4, 1, 2, 60, 'Did you finish the lab report?'), msg(5, 2, 1, 55, 'Almost. The template is here: https://example.com/lab-report'), msg(6, 2, 1, 54, 'Can you check my graph before we submit?', false), msg(7, 3, 1, 200, 'See you on Friday then'), msg(8, 1, 4, 3000, 'Happy birthday, Arif!')],
  },
}

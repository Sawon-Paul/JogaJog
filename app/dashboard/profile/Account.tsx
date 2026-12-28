'use client'
import Link from 'next/link'
import { useTheme } from 'next-themes'
import { useActionState, useMemo, useState, useSyncExternalStore } from 'react'
import { deleteAccount, updateProfile } from '@/app/auth/actions'
import { Avatar } from '@/components/Avatar'
import { useChat } from '@/components/ChatProvider'
import { Field, Message } from '@/components/fields'
import { createClient } from '@/utils/supabase/client'

export default function Account({ email, phone, dob }: { email: string; phone: string; dob: string }) {
  const { me, setMe } = useChat(), { theme, setTheme } = useTheme(), supabase = useMemo(() => createClient(), [])
  const ready = useSyncExternalStore(() => () => {}, () => true, () => false)
  const [saved, save, saving] = useActionState(async (prev: Parameters<typeof updateProfile>[0], form: FormData) => { const r = await updateProfile(prev, form); if (r?.ok) setMe({ ...me, full_name: String(form.get('fullName')).trim() }); return r }, null)
  const [removed, remove, removing] = useActionState(deleteAccount, null), [photo, setPhoto] = useState<Parameters<typeof Message>[0]['result']>(null), [busy, setBusy] = useState(false)

  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; e.target.value = ''
    if (!file) return
    setBusy(true); setPhoto(null)
    try {
      // Crop to a small square, so pictures load fast and phone location data is dropped.
      const bitmap = await createImageBitmap(file), side = Math.min(bitmap.width, bitmap.height), canvas = document.createElement('canvas'); canvas.width = canvas.height = 320
      canvas.getContext('2d')!.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 320, 320)
      const blob = await new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no()), 'image/webp', 0.88)), path = `${me.id}-${crypto.randomUUID()}.${blob.type.split('/')[1]}`
      const { error } = await supabase.storage.from('avatars').upload(path, blob, { contentType: blob.type }); if (error) throw error
      const avatar_url = supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl, { error: failed } = await supabase.from('profiles').update({ avatar_url }).eq('id', me.id); if (failed) throw failed
      setMe({ ...me, avatar_url }); setPhoto({ ok: 'Picture updated.' })
    } catch { setPhoto({ error: "Couldn't use that picture. Try a JPG or PNG." }) }
    setBusy(false)
  }
  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-8">
      <h1 className="text-4xl">Account</h1>
      <section className="panel space-y-5 p-5 sm:p-7">
        <div className="flex items-center gap-5"><Avatar person={me} size={88} /><div><label className="btn btn-plain cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-teal">{busy ? 'Uploading…' : 'Change picture'}<input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={upload} /></label></div></div>
        <Message result={photo} />
        <form action={save} className="space-y-4">
          <Field label="Name" name="fullName" defaultValue={me.full_name ?? ''} key={me.full_name} maxLength={80} autoComplete="name" required />
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Phone (private)" name="phone" type="tel" defaultValue={phone} autoComplete="tel" /><Field label="Birth date (private)" name="dob" type="date" defaultValue={dob} /></div>
          <Message result={saved} /><button className="btn" disabled={saving}>{saving ? 'Saving…' : 'Save details'}</button>
        </form>
      </section>
      <section className="panel p-5 sm:p-7"><h2 className="mb-3 text-2xl">Signing in</h2><p className="mb-4 break-words">You log in with <strong>{email}</strong>.</p><p className="flex flex-wrap gap-3"><Link className="btn btn-plain" href="/dashboard/profile/change-email">Change email</Link><Link className="btn btn-plain" href="/dashboard/profile/change-password">Change password</Link></p></section>
      <section className="panel p-5 sm:p-7"><fieldset><legend className="mb-3 font-display text-2xl font-bold">Appearance</legend><div className="flex flex-wrap gap-5">{['light', 'dark', 'system'].map((t) => <label key={t} className="flex min-h-11 items-center gap-2 text-lg"><input type="radio" name="theme" className="size-5 accent-pink" checked={ready && theme === t} onChange={() => setTheme(t)} />{t === 'system' ? 'Same as my device' : t === 'light' ? 'Light' : 'Dark'}</label>)}</div></fieldset></section>
      <form action="/auth/signout" method="post" className="md:hidden"><button className="btn btn-plain w-full">Log out</button></form>
      <details className="panel p-5 sm:p-7"><summary className="cursor-pointer font-display text-2xl font-bold">Delete account</summary>
        <form action={remove} className="mt-4 space-y-4"><p>This removes your account for good. There is no way to undo it.</p><Field label="Type DELETE to confirm" name="confirm" autoComplete="off" required /><Message result={removed} /><button className="btn bg-danger text-page hover:bg-danger" disabled={removing}>{removing ? 'Deleting…' : 'Delete my account'}</button></form>
      </details>
    </div>
  )
}

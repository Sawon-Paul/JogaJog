'use client'
import { useActionState, useState } from 'react'
import { sendPasswordCode, setPassword, type Result } from '@/app/auth/actions'
import { CodeField, Field, Message, PasswordField, Resend } from './fields'

/** Email a code, then use it to choose a new password. */
export function PasswordFlow({ email: known, done }: { email?: string; done: React.ReactNode }) {
  const [email, setEmail] = useState(known ?? ''), [step, setStep] = useState(1), [sent, setSent] = useState<Result>(null), [sending, setSending] = useState(false)
  const [result, action, busy] = useActionState(setPassword, null)
  if (result?.ok) return <div className="space-y-5"><Message result={result} />{done}</div>
  if (step === 1) return (
    <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); setSending(true); const r = await sendPasswordCode(email); setSending(false); setSent(r); if (r?.ok) setStep(2) }}>
      {known ? <p>We&rsquo;ll email a code to <strong>{known}</strong>.</p> : <Field label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />}
      <Message result={sent} /><button className="btn w-full" disabled={sending}>{sending ? 'Sending…' : 'Email me a code'}</button>
    </form>
  )
  return (
    <form action={action} className="space-y-4" onSubmit={() => setSent(null)}>
      <input type="hidden" name="email" value={email} /><CodeField /><PasswordField label="New password, at least 8 characters" autoComplete="new-password" minLength={8} />
      <Message result={sent ?? result} /><button className="btn w-full" disabled={busy}>{busy ? 'Saving…' : 'Save new password'}</button>
      <Resend send={() => sendPasswordCode(email)} onResult={setSent} />
    </form>
  )
}

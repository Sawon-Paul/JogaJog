'use client'
import Link from 'next/link'
import { useActionState, useState } from 'react'
import { confirmEmail, sendEmailCode, type Result } from '@/app/auth/actions'
import { CodeField, Field, Message, Resend } from '@/components/fields'

export default function ChangeEmail() {
  const [email, setEmail] = useState(''), [step, setStep] = useState(1), [sent, setSent] = useState<Result>(null), [sending, setSending] = useState(false)
  const [result, action, busy] = useActionState(confirmEmail, null)
  return (
    <div className="mx-auto max-w-md space-y-6 px-4 py-8">
      <Link href="/dashboard/profile" className="font-semibold text-teal underline underline-offset-4">Back to account</Link><h1 className="text-4xl">Change email</h1>
      <div className="panel p-6">
        {result?.ok ? <Message result={result} /> : step === 1 ? (
          <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); setSending(true); const r = await sendEmailCode(email); setSending(false); setSent(r); if (r?.ok) setStep(2) }}>
            <Field label="New email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /><Message result={sent} /><button className="btn w-full" disabled={sending}>{sending ? 'Sending…' : 'Send a code to it'}</button>
          </form>
        ) : (
          <form action={action} onSubmit={() => setSent(null)} className="space-y-4"><input type="hidden" name="email" value={email} /><CodeField /><Message result={sent ?? result} /><button className="btn w-full" disabled={busy}>{busy ? 'Checking…' : 'Change email'}</button><Resend send={() => sendEmailCode(email)} onResult={setSent} /></form>
        )}
      </div>
    </div>
  )
}

'use client'
import { useActionState, useState } from 'react'
import { CodeField, Message, Resend } from '@/components/fields'
import { resendSignup, verifySignup, type Result } from '../auth/actions'

export default function VerifyForm({ email }: { email: string }) {
  const [result, action, busy] = useActionState(verifySignup, null), [sent, setSent] = useState<Result>(null)
  return (
    <form action={action} onSubmit={() => setSent(null)} className="space-y-4">
      <input type="hidden" name="email" value={email} /><CodeField /><Message result={sent ?? result} />
      <button className="btn w-full" disabled={busy}>{busy ? 'Checking…' : 'Confirm email'}</button>
      <Resend send={() => resendSignup(email)} onResult={setSent} />
    </form>
  )
}

'use client'
import Link from 'next/link'
import { useActionState } from 'react'
import { AuthCard } from '@/components/AuthCard'
import { Field, Message, PasswordField } from '@/components/fields'
import { login } from '../auth/actions'

export default function LoginPage() {
  const [result, action, busy] = useActionState(login, null)
  return (
    <AuthCard title="Welcome back">
      <form action={action} className="space-y-4">
        <Field label="Email" name="email" type="email" autoComplete="email" required defaultValue={result?.email} key={result?.email} />
        <PasswordField autoComplete="current-password" />
        <Message result={result} />
        <button className="btn w-full" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
      <p className="mt-6 flex flex-wrap justify-between gap-2"><Link className="font-semibold text-teal underline underline-offset-4" href="/forgot-password">Forgot your password?</Link><Link className="font-semibold text-teal underline underline-offset-4" href="/signup">Create an account</Link></p>
    </AuthCard>
  )
}

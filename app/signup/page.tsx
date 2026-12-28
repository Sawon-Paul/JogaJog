'use client'
import Link from 'next/link'
import { useActionState } from 'react'
import { AuthCard } from '@/components/AuthCard'
import { Field, Message, PasswordField } from '@/components/fields'
import { signup } from '../auth/actions'

export default function SignupPage() {
  const [result, action, busy] = useActionState(signup, null)
  return (
    <AuthCard title="Create your account" intro="Friends see your name and picture. Your phone number and birth date stay private.">
      <form action={action} className="space-y-4">
        <Field label="Name" name="fullName" autoComplete="name" maxLength={80} required />
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <div className="grid gap-4 sm:grid-cols-2"><Field label="Phone" name="phone" type="tel" autoComplete="tel" placeholder="+880 1XXX-XXXXXX" required /><Field label="Birth date" name="dob" type="date" autoComplete="bday" required /></div>
        <PasswordField autoComplete="new-password" minLength={8} label="Password, at least 8 characters" />
        <Message result={result} />
        <button className="btn w-full" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
      </form>
      <p className="mt-6">Already have one? <Link className="font-semibold text-teal underline underline-offset-4" href="/login">Log in</Link></p>
    </AuthCard>
  )
}

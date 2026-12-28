'use server'
import { redirect } from 'next/navigation'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { createClient } from '@/utils/supabase/server'

export type Result = { error?: string; ok?: string; email?: string } | null
const text = (f: FormData, key: string, max = 200) => String(f.get(key) ?? '').trim().slice(0, max)
const password = (f: FormData) => String(f.get('password') ?? '')
const slow = 'Too many tries. Wait a minute, then try again.'
const explain = (e: { status?: number; code?: string }, fallback: string) =>
  e.status === 429 ? slow : e.code === 'weak_password' ? 'Choose a stronger password, with at least 8 characters.' : e.code === 'same_password' ? 'That is already your password.' : fallback

export async function login(_: Result, form: FormData): Promise<Result> {
  const supabase = await createClient(), email = text(form, 'email')
  const { error } = await supabase.auth.signInWithPassword({ email, password: password(form) })
  if (error?.code === 'email_not_confirmed') redirect(`/verify-otp?email=${encodeURIComponent(email)}`)
  if (error) return { error: explain(error, "That email and password don't match."), email }
  redirect('/dashboard/chat')
}

export async function signup(_: Result, form: FormData): Promise<Result> {
  const supabase = await createClient(), email = text(form, 'email'), full_name = text(form, 'fullName', 80)
  if (!full_name) return { error: 'Enter your name.', email }
  if (password(form).length < 8) return { error: 'Use at least 8 characters for the password.', email }
  const { data, error } = await supabase.auth.signUp({ email, password: password(form), options: { data: { full_name, phone_number: text(form, 'phone', 30), dob: text(form, 'dob', 10) } } })
  if (error) return { error: explain(error, "We couldn't create that account. If you already have one, log in instead."), email }
  redirect(data.session ? '/dashboard' : `/verify-otp?email=${encodeURIComponent(email)}`)
}

export async function verifySignup(_: Result, form: FormData): Promise<Result> {
  const supabase = await createClient()
  const { error } = await supabase.auth.verifyOtp({ email: text(form, 'email'), token: text(form, 'code', 12), type: 'signup' })
  if (error) return { error: explain(error, 'That code is wrong or has expired. Ask for a new one.') }
  redirect('/dashboard')
}
export async function resendSignup(email: string): Promise<Result> {
  const supabase = await createClient()
  const { error } = await supabase.auth.resend({ type: 'signup', email })
  return error ? { error: explain(error, "Couldn't send a new code. Please try again.") } : { ok: 'New code sent.' }
}

/** Used by "forgot password" and by "change password". Never says whether an email has an account. */
export async function sendPasswordCode(email: string): Promise<Result> {
  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim())
  return error?.status === 429 ? { error: slow } : { ok: 'If that email has an account, a code is on its way.' }
}
export async function setPassword(_: Result, form: FormData): Promise<Result> {
  if (password(form).length < 8) return { error: 'Use at least 8 characters for the password.' }
  const supabase = await createClient()
  const { error } = await supabase.auth.verifyOtp({ email: text(form, 'email'), token: text(form, 'code', 12), type: 'recovery' })
  if (error) return { error: explain(error, 'That code is wrong or has expired. Ask for a new one.') }
  const { error: failed } = await supabase.auth.updateUser({ password: password(form) })
  if (failed) return { error: explain(failed, "Couldn't save the password. Ask for a new code and try again.") }
  return { ok: 'Password changed.' }
}

export async function sendEmailCode(email: string): Promise<Result> {
  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({ email: email.trim() })
  return error ? { error: explain(error, "Couldn't use that email address.") } : { ok: 'We sent a code to the new address.' }
}
export async function confirmEmail(_: Result, form: FormData): Promise<Result> {
  const supabase = await createClient()
  const { error } = await supabase.auth.verifyOtp({ email: text(form, 'email'), token: text(form, 'code', 12), type: 'email_change' })
  return error ? { error: explain(error, 'That code is wrong or has expired. Ask for a new one.') } : { ok: 'Email changed.' }
}

export async function updateProfile(_: Result, form: FormData): Promise<Result> {
  const supabase = await createClient(), full_name = text(form, 'fullName', 80)
  if (!full_name) return { error: 'Enter your name.' }
  const { data, error } = await supabase.auth.updateUser({ data: { full_name, phone_number: text(form, 'phone', 30), dob: text(form, 'dob', 10) } })
  if (error || !data.user) return { error: "Couldn't save your details. Please try again." }
  // Only the name goes in the public table. Phone and birth date stay in the private account.
  const { error: failed } = await supabase.from('profiles').update({ full_name }).eq('id', data.user.id)
  return failed ? { error: "Couldn't update your public name. Please try again." } : { ok: 'Details saved.' }
}

export async function deleteAccount(_: Result, form: FormData): Promise<Result> {
  if (text(form, 'confirm') !== 'DELETE') return { error: 'Type DELETE in capital letters to confirm.' }
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return { error: "Deleting accounts isn't set up on this site yet." }
  const admin = createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { autoRefreshToken: false, persistSession: false } })
  const { error } = await admin.auth.admin.deleteUser(user.id)
  if (error) return { error: "Couldn't delete the account. Please try again." }
  await supabase.auth.signOut({ scope: 'local' })
  redirect('/')
}

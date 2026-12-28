'use client'
import { useEffect, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import type { Result } from '@/app/auth/actions'

export function Field({ label, hint, ...props }: { label: string; hint?: string } & React.ComponentProps<'input'>) {
  return <label className="block"><span className="label">{label}</span><input className="field" {...props} />{hint && <span className="mt-1 block text-sm text-soft">{hint}</span>}</label>
}
export function PasswordField({ label = 'Password', ...props }: { label?: string } & React.ComponentProps<'input'>) {
  const [show, setShow] = useState(false)
  return (
    <div><label className="label" htmlFor="password">{label}</label>
      <div className="relative"><input id="password" name="password" className="field pr-12" type={show ? 'text' : 'password'} required {...props} />
        <button type="button" className="icon-btn absolute right-0 top-0 text-soft" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={19} /> : <Eye size={19} />}</button></div>
    </div>
  )
}
export const CodeField = () => <Field label="Code from the email" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={12} required autoFocus />
export function Message({ result }: { result: Result }) {
  return <div aria-live="polite">{(result?.error || result?.ok) && <p className={`rounded-lg border-l-4 bg-hover px-4 py-3 font-semibold ${result.error ? 'border-danger text-danger' : 'border-teal text-teal'}`}>{result.error ?? result.ok}</p>}</div>
}
/** Sends another code, at most once every 30 seconds. */
export function Resend({ send, onResult }: { send: () => Promise<Result>; onResult: (r: Result) => void }) {
  const [wait, setWait] = useState(30)
  useEffect(() => { if (!wait) return; const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t) }, [wait])
  return <button type="button" className="font-semibold text-teal underline underline-offset-4 disabled:text-soft disabled:no-underline" disabled={wait > 0} onClick={async () => { setWait(30); onResult(await send()) }}>{wait ? `Send a new code in ${wait}s` : 'Send a new code'}</button>
}

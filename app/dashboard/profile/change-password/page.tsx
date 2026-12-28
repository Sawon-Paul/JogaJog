import type { Metadata } from 'next'
import Link from 'next/link'
import { PasswordFlow } from '@/components/PasswordFlow'
import { createClient } from '@/utils/supabase/server'

export const metadata: Metadata = { title: 'Change password' }
export default async function ChangePassword() {
  const supabase = await createClient(), { data: { user } } = await supabase.auth.getUser()
  return <div className="mx-auto max-w-md space-y-6 px-4 py-8"><Link href="/dashboard/profile" className="font-semibold text-teal underline underline-offset-4">Back to account</Link><h1 className="text-4xl">Change password</h1><div className="panel p-6"><PasswordFlow email={user?.email} done={<Link className="btn w-full" href="/dashboard/profile">Done</Link>} /></div></div>
}

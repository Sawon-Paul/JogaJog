import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import Account from './Account'

export const metadata: Metadata = { title: 'Account' }
export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  return <Account email={user.email ?? ''} phone={user.user_metadata.phone_number ?? ''} dob={user.user_metadata.dob ?? ''} />
}

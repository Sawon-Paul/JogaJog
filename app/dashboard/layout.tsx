import { redirect } from 'next/navigation'
import { ChatProvider } from '@/components/ChatProvider'
import { Shell } from '@/components/Shell'
import { createClient } from '@/utils/supabase/server'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data } = await supabase.from('profiles').select('id, full_name, avatar_url').eq('id', user.id).maybeSingle()
  return <ChatProvider me={data ?? { id: user.id, full_name: user.user_metadata.full_name ?? null, avatar_url: null }}><Shell>{children}</Shell></ChatProvider>
}

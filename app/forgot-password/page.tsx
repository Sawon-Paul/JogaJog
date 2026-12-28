import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthCard } from '@/components/AuthCard'
import { PasswordFlow } from '@/components/PasswordFlow'

export const metadata: Metadata = { title: 'Reset your password' }
export default function ForgotPassword() {
  return <AuthCard title="Reset your password"><PasswordFlow done={<Link href="/dashboard/chat" className="btn w-full">Go to your chats</Link>} /><p className="mt-6"><Link className="font-semibold text-teal underline underline-offset-4" href="/login">Back to log in</Link></p></AuthCard>
}

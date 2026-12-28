import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AuthCard } from '@/components/AuthCard'
import VerifyForm from './VerifyForm'

export const metadata: Metadata = { title: 'Confirm your email' }
export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email } = await searchParams
  if (!email) redirect('/signup')
  return <AuthCard title="Check your email" intro={`We sent a code to ${email}.`}><VerifyForm email={email} /></AuthCard>
}

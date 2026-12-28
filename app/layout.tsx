import type { Metadata } from 'next'
import { Baloo_Da_2, Hind_Siliguri } from 'next/font/google'
import { ThemeProvider } from 'next-themes'
import './globals.css'

// Both fonts cover Bangla and English.
const head = Baloo_Da_2({ subsets: ['bengali', 'latin'], variable: '--font-head' })
const body = Hind_Siliguri({ subsets: ['bengali', 'latin'], weight: ['400', '600'], variable: '--font-body' })

export const metadata: Metadata = {
  title: { default: 'JogaJog', template: '%s | JogaJog' },
  description: 'Message your friends in real time, in Bangla or English.',
  icons: { icon: '/icon.svg' },
}
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${head.variable} ${body.variable} font-sans antialiased`}><ThemeProvider attribute="class" defaultTheme="system" enableSystem>{children}</ThemeProvider></body>
    </html>
  )
}

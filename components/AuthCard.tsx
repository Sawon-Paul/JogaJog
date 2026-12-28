import Link from 'next/link'

export function AuthCard({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <main className="grid min-h-svh place-items-center bg-marigold px-4 py-10">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-panel">
        <div className="trim" aria-hidden />
        <div className="p-6 sm:p-9">
          <Link href="/" lang="bn" className="font-display text-2xl font-bold text-pink dark:text-marigold" aria-label="JogaJog home">যোগাযোগ</Link>
          <h1 className="mt-4 text-3xl">{title}</h1>
          {intro && <p className="mt-2 text-soft">{intro}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </main>
  )
}

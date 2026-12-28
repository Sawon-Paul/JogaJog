import Link from 'next/link'

export default function Home() {
  return (
    <main className="flex min-h-svh flex-col overflow-hidden bg-marigold text-ink">
      <div className="trim" aria-hidden />
      <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-6 py-10 md:grid-cols-[1.15fr_1fr]">
        <div>
          <h1><span lang="bn" className="block text-[clamp(4.5rem,15vw,10rem)] leading-[.95] text-pink">যোগাযোগ</span><span className="sr-only">JogaJog</span></h1>
          <p className="mt-6 max-w-md text-xl font-semibold leading-snug">JogaJog means &ldquo;keeping in touch&rdquo;. Find your friends and talk in real time, in Bangla or English.</p>
          <p className="mt-8 flex flex-wrap gap-3"><Link href="/signup" className="btn px-6 text-lg">Create an account</Link><Link href="/login" className="btn border-2 border-ink bg-transparent px-6 text-lg text-ink hover:bg-ink hover:text-white">Log in</Link></p>
        </div>
        <div aria-hidden className="space-y-3 text-lg font-semibold">
          <p lang="bn" className="w-fit max-w-[85%] rounded-2xl rounded-bl-none bg-white px-5 py-3">কেমন আছিস? কতদিন কথা হয় না!</p>
          <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-none bg-ink px-5 py-3 text-white">Too long! Tea at TSC on Friday?</p>
          <p lang="bn" className="w-fit max-w-[85%] rounded-2xl rounded-bl-none bg-white px-5 py-3">অবশ্যই। পাঁচটায় দেখা হবে।</p>
          <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-none bg-[#00695f] px-5 py-3 text-white">I&rsquo;ll bring everyone</p>
        </div>
      </div>
      <div className="trim rotate-180" style={{ '--trim': '#00695f' } as React.CSSProperties} aria-hidden />
    </main>
  )
}

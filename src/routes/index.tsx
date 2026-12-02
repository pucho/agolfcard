import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  return (
    <main className="mx-auto max-w-[640px] px-4 py-3">
      <h1 className="font-display text-[24px] leading-none font-bold uppercase">Tarjeta de golf</h1>
    </main>
  )
}

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'

interface AuthShellProps {
  eyebrow: string
  title: string
  description: string
  children: ReactNode
}

export function AuthShell({ eyebrow, title, description, children }: AuthShellProps) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <span
              aria-hidden="true"
              className="grid h-9 w-9 place-items-center rounded-[5px] bg-foreground font-mono text-[10px] font-semibold tracking-tight text-background"
            >
              MCW
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[15px] font-semibold tracking-tight">Chill Walk Collective</span>
              <span className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.18em] text-muted-foreground">
                Player accounts
              </span>
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
            Back home
          </Link>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-10 px-6 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:items-center lg:py-16">
        <div className="max-w-xl">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-4 text-balance text-[2.5rem] font-semibold leading-[0.95] tracking-[-0.035em] sm:text-5xl">
            {title}
          </h1>
          <p className="mt-5 text-pretty text-base leading-relaxed text-muted-foreground">
            {description}
          </p>
          <p className="mt-6 border-l-2 border-accent/60 pl-4 font-mono text-[10.5px] uppercase leading-relaxed tracking-[0.14em] text-muted-foreground">
            Watch walks · Spot minerals · Earn C$ &amp; CC · Collect Robert St deeds
          </p>
        </div>

        <section className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-[0_28px_70px_-36px_oklch(0_0_0/0.9)] sm:p-7">
          {children}
        </section>
      </main>
    </div>
  )
}

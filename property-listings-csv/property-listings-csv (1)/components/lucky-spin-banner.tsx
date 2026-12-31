import { Recycle, Sparkles } from 'lucide-react'

export function LuckySpinBanner() {
  return (
    <section aria-labelledby="lucky-spin-title" className="mx-auto mt-10 max-w-6xl px-6">
      <div className="rounded-lg border border-accent/35 bg-accent/[0.07] px-5 py-5 sm:px-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="eyebrow inline-flex items-center gap-1.5">
              <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
              First Lucky Spin · Recycling Prize Pool
            </p>
            <h2
              id="lucky-spin-title"
              className="mt-2 text-balance text-xl font-semibold tracking-tight sm:text-2xl"
            >
              First Lucky Spin:{' '}
              <span className="text-accent">427 Containers Rescued</span>
            </h2>
            <p className="mt-1.5 max-w-2xl text-pretty text-[13px] leading-relaxed text-muted-foreground">
              All 39 logged players (P001–P039) on this Leaderboard are eligible for the draw!
            </p>
          </div>
          <span
            aria-hidden="true"
            className="hidden shrink-0 place-items-center rounded-full border border-accent/40 bg-accent/10 p-2.5 text-accent sm:grid"
          >
            <Recycle className="h-5 w-5" />
          </span>
        </div>

        <dl className="mt-4 flex flex-wrap items-stretch gap-2 border-t border-dashed border-accent/25 pt-4">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 rounded-md border border-accent/30 bg-background/45 px-3 py-2">
            <dt className="label-mono">Total Cash Pot</dt>
            <dd className="font-mono text-[13px] font-medium tabular-nums text-accent">
              $21.35 AUD
            </dd>
            <dd className="font-mono text-[11px] text-muted-foreground">
              (from $42.70 recycled)
            </dd>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 rounded-md border border-border bg-background/45 px-3 py-2">
            <dt className="label-mono">3 Winners</dt>
            <dd className="font-mono text-[13px] font-medium tabular-nums text-foreground">
              1st ($12.80) · 2nd ($5.35) · 3rd ($3.20)
            </dd>
          </div>

          <div className="flex min-w-0 flex-1 basis-64 items-baseline gap-x-2 gap-y-1 rounded-md border border-border bg-background/45 px-3 py-2">
            <dt className="label-mono shrink-0">Note</dt>
            <dd className="text-[12px] leading-snug text-muted-foreground">
              40% to business savings/ops · 5% charity · 5% future initiatives
            </dd>
          </div>
        </dl>
      </div>
    </section>
  )
}

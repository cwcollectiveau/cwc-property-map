import Link from 'next/link'
import {
  ArrowRight,
  Building2,
  ChevronDown,
  Coins,
  Eye,
  Gem,
  KeyRound,
  MapPin,
  Play,
  Recycle,
  Sparkles,
} from 'lucide-react'
import { DailyClaimCard } from './daily-claim-card'
import { LandingHeader } from './landing-header'

const STEPS = [
  {
    title: 'Watch & Spot',
    body: 'Watch recorded walks, find hidden minerals, and solve location clues.',
    icon: Eye,
  },
  {
    title: 'Earn C$ & CC',
    body: 'Earn C$ to buy properties and climb the ladder (which sets your tax bracket), and CC to compete for the monthly reward pool. Plus claim a weekly C$5 Community Activity Bonus for participating on any of our socials.',
    icon: Coins,
  },
  {
    title: 'Collect & Win',
    body: 'Grab Robert St deeds, complete colour sets for 2x rent, and track your rank live on the Leaderboard.',
    icon: KeyRound,
  },
]

const GLOSSARY = [
  {
    title: 'C$ vs CC',
    kicker: 'Spend vs compete',
    icon: Coins,
    body: 'C$ (Chill Dollars) is your spendable balance — buy properties and climb the ladder. CC (Chill Coins) comes from recycled containers and competes for the monthly reward pool; it never changes your ladder rung or tax bracket.',
  },
  {
    title: 'Tax Brackets & Rent',
    kicker: 'Climb & collect',
    icon: Building2,
    body: 'Climbing the C$ ladder sets your tax bracket. Every deed you own pays weekly rent — complete a full colour set and that rent doubles to 2x.',
  },
  {
    title: 'Recycling Refunds',
    kicker: 'How the pool is funded',
    icon: Recycle,
    body: 'Container refunds collected across Australia help fund the monthly reward pool for CC competitors. More containers rescued means more to play for.',
  },
]

export function LandingPage() {
  return (
    <div id="top" className="min-h-screen">
      <LandingHeader />

      <main>
        <section aria-labelledby="hero-title" className="relative">
          <div className="mx-auto max-w-6xl px-6 pb-12 pt-10 sm:pb-16 sm:pt-16">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14">
              <div className="min-w-0">
                <p className="eyebrow inline-flex items-center gap-2">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
                  Chill Walk Collective · South East QLD
                </p>
                <h1
                  id="hero-title"
                  className="mt-5 text-balance text-[2.6rem] font-semibold leading-[0.94] tracking-[-0.04em] sm:text-6xl lg:text-[4.15rem]"
                >
                  Watch Real Walks.{' '}
                  <span className="block text-accent">Collect Hidden Minerals.</span>{' '}
                  <span className="block">Build Your Street Empire.</span>
                </h1>
                <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
                  {
                    'No walking required — tune in to our recorded South East QLD walks, spot hidden minerals, earn Chill Dollars (C$) & Chill Coins (CC), and claim real-world inspired property deeds.'
                  }
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    href="/street"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-accent px-5 text-sm font-semibold text-accent-foreground transition hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    Browse Robert St Drop
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                  <a
                    href="#how-it-works"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-border bg-secondary/35 px-5 text-sm font-medium text-foreground transition hover:border-accent/60 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    How It Works
                    <ChevronDown aria-hidden="true" className="h-4 w-4" />
                  </a>
                </div>

                <p className="mt-5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                  39 deeds live · Robert St, Labrador · Drop 1
                </p>
              </div>

              <div className="relative mx-auto w-full max-w-[390px] lg:max-w-[430px]">
                <div className="overflow-hidden rounded-2xl border border-border bg-secondary shadow-[0_32px_80px_-32px_oklch(0_0_0/0.95)]">
                  <div className="relative aspect-[4/5]">
                    <img
                      src="/images/hero-walk.png"
                      alt="Golden-hour bushwalk along a rocky creek in South East Queensland"
                      className="h-full w-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/5 to-background/30"
                    />

                    <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-background/25 bg-background/70 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-foreground backdrop-blur">
                        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-destructive" />
                        Recorded walk
                      </span>
                      <span className="rounded-full border border-background/20 bg-background/65 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-foreground backdrop-blur">
                        SE QLD
                      </span>
                    </div>

                    <Link
                      href="/street"
                      aria-label="Browse Robert St Drop"
                      className="absolute left-1/2 top-[42%] grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-foreground/25 bg-background/65 text-foreground backdrop-blur transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      <Play aria-hidden="true" className="ml-0.5 h-6 w-6 fill-current" />
                    </Link>

                    <div className="absolute inset-x-4 bottom-4">
                      <div className="rounded-xl border border-border/80 bg-background/85 p-4 backdrop-blur-md">
                        <p className="label-mono">Robert St · Episode 01</p>
                        <p className="mt-1.5 text-balance text-lg font-semibold leading-tight tracking-tight">
                          Spot the mineral. Solve the clue. Claim the deed.
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/35 bg-accent/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-accent">
                            <Gem aria-hidden="true" className="h-3 w-3" />
                            Hidden minerals
                          </span>
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/60 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                            <Building2 aria-hidden="true" className="h-3 w-3" />
                            39 deeds
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-10 sm:mt-12">
              <DailyClaimCard nextPath="/" />
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          aria-labelledby="how-title"
          className="mx-auto max-w-6xl scroll-mt-36 border-t border-border/70 px-6 pt-16 sm:pt-20"
        >
          <div className="max-w-2xl">
            <p className="eyebrow">How it works</p>
            <h2
              id="how-title"
              className="mt-3 text-balance text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-4xl"
            >
              From your feed to the Robert St register.
            </h2>
            <p className="mt-3 text-pretty text-base leading-relaxed text-muted-foreground">
              No walking required. Watch, spot, earn — then build your street empire from your
              phone.
            </p>
          </div>

          <ol className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="flex flex-col rounded-lg border border-border bg-secondary/35 p-5 sm:p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    aria-hidden="true"
                    className="grid h-10 w-10 place-items-center rounded-md border border-accent/40 bg-accent/10 text-accent"
                  >
                    <step.icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                    Step {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-semibold tracking-tight">{step.title}</h3>
                <p className="mt-2 text-pretty text-sm leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section
          id="glossary"
          aria-labelledby="glossary-title"
          className="mx-auto mt-16 max-w-6xl scroll-mt-36 px-6 sm:mt-20"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">Glossary · 30-second version</p>
              <h2
                id="glossary-title"
                className="mt-3 text-balance text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-4xl"
              >
                Know your C$ from your CC.
              </h2>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              Three things before your first deed
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {GLOSSARY.map((item) => (
              <article
                key={item.title}
                className="rounded-lg bg-card p-5 text-card-foreground shadow-[0_1px_0_oklch(0_0_0/0.25),0_18px_38px_-28px_oklch(0_0_0/0.85)] sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    aria-hidden="true"
                    className="grid h-10 w-10 place-items-center rounded-md border border-card-foreground/15 bg-card-foreground/[0.04] text-card-foreground"
                  >
                    <item.icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-card-foreground/55">
                    {item.kicker}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-semibold tracking-tight">{item.title}</h3>
                <p className="mt-2 text-pretty text-sm leading-relaxed text-card-foreground/75">
                  {item.body}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="start-title" className="mx-auto mt-16 max-w-6xl px-6 sm:mt-20">
          <div className="rounded-xl border border-accent/35 bg-accent/[0.07] p-6 sm:p-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <p className="eyebrow inline-flex items-center gap-1.5">
                  <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
                  Robert St · Drop 1 · Labrador
                </p>
                <h2
                  id="start-title"
                  className="mt-2 text-balance text-2xl font-semibold tracking-tight sm:text-3xl"
                >
                  The street is open. Pick your first deed.
                </h2>
                <p className="mt-2 text-pretty text-sm leading-relaxed text-muted-foreground">
                  39 real-world inspired properties are on the register. Browse for free, then
                  sign in to claim with C$.
                </p>
              </div>
              <div className="flex flex-col gap-2.5 sm:flex-row md:shrink-0">
                <Link
                  href="/street"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-accent px-5 text-sm font-semibold text-accent-foreground transition hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  Browse Robert St Drop
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
                <Link
                  href="/leaderboard"
                  className="inline-flex h-11 items-center justify-center rounded-md border border-border px-5 text-sm font-medium text-foreground transition hover:border-accent/60 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  See the Leaderboard
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="mt-20 border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            Chill Walk Collective · South East QLD · Robert St Drop 1
          </p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
            {[
              { href: '/street', label: 'Street Drop' },
              { href: '/portfolio', label: 'My Portfolio' },
              { href: '/leaderboard', label: 'Leaderboard' },
              { href: '/login', label: 'Sign in' },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-sm font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  )
}

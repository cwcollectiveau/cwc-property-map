import { MapPin } from 'lucide-react'

export function SiteHeader() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <a
          href="#top"
          className="flex items-center gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <span
            aria-hidden="true"
            className="grid h-9 w-9 place-items-center rounded-[5px] bg-foreground font-mono text-[10px] font-semibold tracking-tight text-background"
          >
            MCW
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[15px] font-semibold tracking-tight">Property Register</span>
            <span className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.18em] text-muted-foreground">
              Master backend · Properties
            </span>
          </span>
        </a>
        <p className="hidden items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground sm:flex">
          <MapPin aria-hidden="true" className="h-3.5 w-3.5" />
          Labrador · Robert St · Drop 1
        </p>
      </div>
    </header>
  )
}

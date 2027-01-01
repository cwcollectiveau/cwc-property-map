'use client'

import { Building2, MapPin, Trophy, Wallet } from 'lucide-react'
import { Tabs, type TabItem } from './tabs'

export type RegisterView = 'street' | 'portfolio' | 'leaderboard'

const VIEW_TABS: TabItem<RegisterView>[] = [
  {
    id: 'street',
    label: 'Street Drop',
    icon: <Building2 aria-hidden="true" className="h-3.5 w-3.5" />,
  },
  {
    id: 'portfolio',
    label: 'My Portfolio',
    icon: <Wallet aria-hidden="true" className="h-3.5 w-3.5" />,
  },
  {
    id: 'leaderboard',
    label: 'Leaderboard',
    icon: <Trophy aria-hidden="true" className="h-3.5 w-3.5" />,
  },
]

interface SiteHeaderProps {
  view: RegisterView
  onViewChange: (view: RegisterView) => void
}

export function SiteHeader({ view, onViewChange }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex items-center justify-between gap-4 py-4">
          <button
            type="button"
            onClick={() => onViewChange('street')}
            className="flex cursor-pointer items-center gap-3 rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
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
          </button>
          <p className="hidden items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground sm:flex">
            <MapPin aria-hidden="true" className="h-3.5 w-3.5" />
            Labrador · Robert St · Drop 1
          </p>
        </div>

        <nav aria-label="Register views" className="-mt-1 overflow-x-auto pb-3">
          <Tabs
            tabs={VIEW_TABS}
            active={view}
            onChange={onViewChange}
            ariaLabel="Register views"
            idPrefix="view"
            panelId="view-panel"
          />
        </nav>
      </div>
    </header>
  )
}

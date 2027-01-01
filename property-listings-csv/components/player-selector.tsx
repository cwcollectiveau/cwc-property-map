'use client'

import { useEffect, useId, useMemo, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react'
import { Check, ChevronDown, Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import { playerHandle, searchPlayers, type DashboardPlayer } from '@/lib/player-dashboard'

interface PlayerSelectorProps {
  players: DashboardPlayer[]
  selectedId: string | null
  onSelect: (id: string) => void
}

export function PlayerSelector({ players, selectedId, onSelect }: PlayerSelectorProps) {
  const baseId = useId()
  const inputId = `${baseId}-input`
  const listboxId = `${baseId}-listbox`
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const selected = players.find((player) => player.id === selectedId) ?? null
  const matches = useMemo(() => searchPlayers(players, query), [players, query])
  const listVisible = open && matches.length > 0
  const activePlayer = listVisible ? matches[activeIndex] : undefined
  const activeDescendant = activePlayer ? `${baseId}-option-${activePlayer.id}` : undefined

  useEffect(() => {
    if (!open || !activeDescendant) return
    document.getElementById(activeDescendant)?.scrollIntoView({ block: 'nearest' })
  }, [open, activeDescendant])

  const choose = (player: DashboardPlayer) => {
    onSelect(player.id)
    setQuery('')
    setOpen(false)
    setActiveIndex(0)
    inputRef.current?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // Enter confirms a CJK IME composition; Safari reports that as keyCode 229.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setOpen(true)
      setActiveIndex((index) => (matches.length === 0 ? 0 : (index + 1) % matches.length))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setOpen(true)
      setActiveIndex((index) =>
        matches.length === 0 ? 0 : (index - 1 + matches.length) % matches.length,
      )
    } else if (event.key === 'Enter') {
      if (listVisible && matches[activeIndex]) {
        event.preventDefault()
        choose(matches[activeIndex])
      }
    } else if (event.key === 'Escape' && open) {
      event.preventDefault()
      setOpen(false)
    }
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false)
  }

  return (
    <div className="relative w-full max-w-xl" onBlur={handleBlur}>
      <label htmlFor={inputId} className="label-mono block">
        Player account lookup
      </label>
      <div className="relative mt-2">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        />
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          role="combobox"
          autoComplete="off"
          spellCheck={false}
          aria-expanded={listVisible}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeDescendant}
          value={query}
          placeholder={
            selected ? `${selected.name} · ${playerHandle(selected)} · ${selected.id}` : 'Search Player ID, name or @handle'
          }
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(true)
            setActiveIndex(0)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          className="h-11 w-full rounded-md border border-border bg-background pl-10 pr-11 text-sm text-foreground placeholder:text-muted-foreground/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label="Show player list"
          onClick={() => {
            inputRef.current?.focus()
            setOpen(true)
          }}
          className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-muted-foreground transition hover:bg-foreground/6 hover:text-foreground"
        >
          <ChevronDown aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>

      {listVisible && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label="Players in the dashboard sheet"
          className="absolute z-30 mt-2 max-h-80 w-full overflow-y-auto overscroll-contain rounded-lg border border-border bg-secondary p-1 shadow-[0_20px_44px_-14px_oklch(0_0_0/0.75)]"
        >
          {matches.map((player, index) => {
            const isSelected = player.id === selectedId
            const isActive = index === activeIndex
            return (
              <li
                key={player.id}
                id={`${baseId}-option-${player.id}`}
                role="option"
                aria-selected={isSelected}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => choose(player)}
                className={cn(
                  'flex cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2 transition',
                  isActive && 'bg-foreground/10',
                )}
              >
                <span className="min-w-0">
                  <span
                    className={cn(
                      'block truncate text-sm font-medium',
                      isSelected ? 'text-accent' : 'text-foreground',
                    )}
                  >
                    {player.name}
                  </span>
                  <span className="mt-0.5 block truncate font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                    {playerHandle(player)} · {player.id}
                    {player.since ? ` · ${player.since}` : ''}
                  </span>
                </span>
                {isSelected && <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-accent" />}
              </li>
            )
          })}
        </ul>
      )}

      {open && query.trim() !== '' && matches.length === 0 && (
        <p
          role="status"
          className="absolute z-30 mt-2 w-full rounded-lg border border-border bg-secondary px-3.5 py-3 text-[13px] text-muted-foreground shadow-[0_20px_44px_-14px_oklch(0_0_0/0.75)]"
        >
          No players match &ldquo;{query.trim()}&rdquo;. Try a Player ID like P001, a name, or a
          @handle.
        </p>
      )}
    </div>
  )
}

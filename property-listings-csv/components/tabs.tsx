'use client'

import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface TabItem<T extends string> {
  id: T
  label: string
  icon?: ReactNode
}

interface TabsProps<T extends string> {
  tabs: TabItem<T>[]
  active: T
  onChange: (id: T) => void
  ariaLabel: string
  idPrefix: string
  /** Set when every tab controls the same panel instead of one panel per tab. */
  panelId?: string
  size?: 'sm' | 'md'
  className?: string
}

export function Tabs<T extends string>({
  tabs,
  active,
  onChange,
  ariaLabel,
  idPrefix,
  panelId,
  size = 'md',
  className,
}: TabsProps<T>) {
  const listRef = useRef<HTMLDivElement>(null)

  const focusTab = (id: T) => {
    requestAnimationFrame(() => {
      listRef.current
        ?.querySelector<HTMLButtonElement>(`[id="${idPrefix}-${id}"]`)
        ?.focus()
    })
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const handled = ['ArrowRight', 'ArrowLeft', 'Home', 'End']
    if (!handled.includes(event.key)) return
    event.preventDefault()
    const current = tabs.findIndex((tab) => tab.id === active)
    const last = tabs.length - 1
    let next = current
    if (event.key === 'ArrowRight') next = current === last ? 0 : current + 1
    if (event.key === 'ArrowLeft') next = current === 0 ? last : current - 1
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = last
    const target = tabs[next]
    onChange(target.id)
    focusTab(target.id)
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={cn(
        'flex w-fit items-center gap-1 rounded-lg border border-border bg-secondary/55 p-1',
        className,
      )}
    >
      {tabs.map((tab) => {
        const selected = tab.id === active
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`${idPrefix}-${tab.id}`}
            aria-selected={selected}
            aria-controls={panelId ?? `${idPrefix}-panel-${tab.id}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            className={cn(
              'inline-flex cursor-pointer items-center whitespace-nowrap rounded-md font-medium transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent',
              size === 'sm'
                ? 'h-8 gap-1.5 px-3 text-xs'
                : 'h-9 gap-1 px-2 text-xs sm:gap-1.5 sm:px-3.5 sm:text-[13px]',
              selected
                ? 'bg-foreground text-background shadow-sm'
                : 'text-muted-foreground hover:bg-foreground/6 hover:text-foreground',
            )}
          >
            {tab.icon}
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}

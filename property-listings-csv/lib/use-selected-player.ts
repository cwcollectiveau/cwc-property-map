'use client'

import { useCallback, useSyncExternalStore } from 'react'

const STORAGE_KEY = 'mcw.selected-player-id'
const CHANGE_EVENT = 'mcw:selected-player-changed'

let memoryValue: string | null = null
let hasMemoryValue = false

function readValue(): string | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw && raw.trim() !== '' ? raw.trim() : null
  } catch {
    return hasMemoryValue ? memoryValue : null
  }
}

function subscribe(onChange: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) onChange()
  }
  window.addEventListener('storage', handleStorage)
  window.addEventListener(CHANGE_EVENT, onChange)
  return () => {
    window.removeEventListener('storage', handleStorage)
    window.removeEventListener(CHANGE_EVENT, onChange)
  }
}

export function setSelectedPlayerId(id: string | null) {
  const next = id && id.trim() !== '' ? id.trim() : null
  memoryValue = next
  hasMemoryValue = true
  try {
    if (next === null) window.localStorage.removeItem(STORAGE_KEY)
    else window.localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Storage can be blocked (private mode). The in-memory copy keeps the
    // claim flow working for the current visit.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

/**
 * Player ID chosen in My Portfolio, remembered in localStorage so the Street
 * Drop deed drawer can read the same account across refreshes.
 */
export function useSelectedPlayerId() {
  const selectedId = useSyncExternalStore(subscribe, readValue, () => null)
  const setSelectedId = useCallback((id: string | null) => setSelectedPlayerId(id), [])
  return { selectedId, setSelectedId }
}

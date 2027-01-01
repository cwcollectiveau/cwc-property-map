'use client'

import { useCallback, useEffect, useState } from 'react'
import type { DailyClaimApiResult } from './auth-types'

const STORAGE_PREFIX = 'mcw.daily-claim.'
const CHANGE_EVENT = 'mcw:daily-claim-changed'
const DAY_MS = 24 * 60 * 60 * 1000

export interface DailyClaimRecord {
  claimedAt: number
  nextClaimAt: number
  baseLiquid: number | null
  serverBalance: number | null
}

function storageKey(playerId: string) {
  return `${STORAGE_PREFIX}${playerId}`
}

function readRecord(playerId: string): DailyClaimRecord | null {
  try {
    const raw = window.localStorage.getItem(storageKey(playerId))
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<DailyClaimRecord>
    if (
      typeof parsed.claimedAt !== 'number' ||
      typeof parsed.nextClaimAt !== 'number' ||
      !Number.isFinite(parsed.claimedAt) ||
      !Number.isFinite(parsed.nextClaimAt)
    ) {
      return null
    }
    return {
      claimedAt: parsed.claimedAt,
      nextClaimAt: parsed.nextClaimAt,
      baseLiquid: typeof parsed.baseLiquid === 'number' ? parsed.baseLiquid : null,
      serverBalance: typeof parsed.serverBalance === 'number' ? parsed.serverBalance : null,
    }
  } catch {
    return null
  }
}

function writeRecord(playerId: string, record: DailyClaimRecord | null) {
  try {
    if (record === null) window.localStorage.removeItem(storageKey(playerId))
    else window.localStorage.setItem(storageKey(playerId), JSON.stringify(record))
  } catch {
    // Storage can be blocked in private mode; the in-memory record still drives the UI.
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { playerId } }))
}

export function formatClaimCountdown(remainingMs: number) {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return `${hours}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`
}

export function useDailyClaim(playerId: string | null, baseLiquid?: number | null) {
  const [record, setRecord] = useState<DailyClaimRecord | null>(null)
  const [ready, setReady] = useState(false)
  const [now, setNow] = useState<number | null>(null)
  const [isClaiming, setIsClaiming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [justClaimed, setJustClaimed] = useState(false)

  useEffect(() => {
    setError(null)
    setJustClaimed(false)
    if (!playerId) {
      setRecord(null)
      setReady(true)
      return
    }

    const sync = () => {
      setRecord(readRecord(playerId))
      setReady(true)
    }
    const handleChange = (event: Event) => {
      const detail = (event as CustomEvent<{ playerId?: string }>).detail
      if (!detail?.playerId || detail.playerId === playerId) sync()
    }
    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === storageKey(playerId)) sync()
    }

    setReady(false)
    sync()
    window.addEventListener(CHANGE_EVENT, handleChange)
    window.addEventListener('storage', handleStorage)
    return () => {
      window.removeEventListener(CHANGE_EVENT, handleChange)
      window.removeEventListener('storage', handleStorage)
    }
  }, [playerId])

  useEffect(() => {
    setNow(Date.now())
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const remainingMs =
    record && now !== null ? Math.max(0, record.nextClaimAt - now) : 0
  const hasActiveClaim = record !== null && now !== null && remainingMs > 0
  const canClaim = ready && playerId !== null && !hasActiveClaim

  const liquidAdjustment =
    record && now !== null && record.nextClaimAt > now
      ? baseLiquid != null && record.baseLiquid != null && baseLiquid > record.baseLiquid
        ? 0
        : 1
      : 0

  const claim = useCallback(async () => {
    if (!playerId || isClaiming) return
    setIsClaiming(true)
    setError(null)
    try {
      const response = await fetch('/api/rewards/daily-claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId }),
      })
      const data = (await response.json().catch(() => null)) as DailyClaimApiResult | null
      if (!response.ok || !data?.ok) {
        setError(data?.error || 'Could not claim your daily C$1. Please try again.')
        return
      }
      const parsedNext = Date.parse(data.nextClaimAt)
      const nextClaimAt = Number.isFinite(parsedNext) ? parsedNext : Date.now() + DAY_MS
      const nextRecord: DailyClaimRecord = {
        claimedAt: Date.now(),
        nextClaimAt,
        baseLiquid: baseLiquid ?? null,
        serverBalance: typeof data.balance === 'number' ? data.balance : null,
      }
      setRecord(nextRecord)
      writeRecord(playerId, nextRecord)
      setNow(Date.now())
      setJustClaimed(Boolean(data.claimed))
    } catch {
      setError('Could not reach the daily bonus service. Please try again.')
    } finally {
      setIsClaiming(false)
    }
  }, [playerId, isClaiming, baseLiquid])

  return {
    ready,
    record,
    remainingMs,
    hasActiveClaim,
    canClaim,
    isClaiming,
    error,
    justClaimed,
    liquidAdjustment,
    claim,
  }
}

'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react'
import useSWR from 'swr'
import type { AuthMeResponse, SessionUser } from '@/lib/auth-types'
import { setSelectedPlayerId } from '@/lib/use-selected-player'

interface AuthContextValue {
  user: SessionUser | null
  isLoading: boolean
  error: Error | undefined
  refresh: () => Promise<unknown>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

async function fetchMe(url: string): Promise<AuthMeResponse> {
  const response = await fetch(url, { cache: 'no-store' })
  if (!response.ok) throw new Error(`Session check failed with ${response.status}.`)
  return (await response.json()) as AuthMeResponse
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data, error, isLoading, mutate } = useSWR<AuthMeResponse>('/api/auth/me', fetchMe, {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
  })

  const user = data?.user ?? null

  useEffect(() => {
    if (!data) return
    setSelectedPlayerId(user ? user.playerId : null)
  }, [data, user])

  const refresh = useCallback(() => mutate(), [mutate])

  const signOut = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } finally {
      setSelectedPlayerId(null)
      await mutate({ user: null }, { revalidate: false })
    }
  }, [mutate])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      error: error instanceof Error ? error : undefined,
      refresh,
      signOut,
    }),
    [user, isLoading, error, refresh, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}

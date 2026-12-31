'use client'

import useSWR from 'swr'
import {
  getPlayerDashboardCsvUrl,
  parsePlayerDashboardCsv,
  type DashboardPlayer,
} from './player-dashboard'

async function fetchPlayers(url: string): Promise<DashboardPlayer[]> {
  const response = await fetch(url, { cache: 'no-store' })
  if (!response.ok) {
    throw new Error(`The Player_Dashboard sheet responded with ${response.status}.`)
  }
  const players = parsePlayerDashboardCsv(await response.text())
  if (players.length === 0) {
    throw new Error('The Player_Dashboard sheet returned no player rows.')
  }
  return players
}

/**
 * Reads the published Player_Dashboard CSV straight from the browser so sheet
 * edits show up without a rebuild. SWR shares one request between the
 * portfolio and leaderboard views and re-checks the sheet every few minutes.
 */
export function usePlayerDashboard() {
  const url = getPlayerDashboardCsvUrl()
  const { data, error, isLoading, isValidating, mutate } = useSWR<DashboardPlayer[]>(
    ['player-dashboard', url],
    ([, csvUrl]: [string, string]) => fetchPlayers(csvUrl),
    {
      revalidateOnFocus: false,
      refreshInterval: 5 * 60 * 1000,
      keepPreviousData: true,
    },
  )

  return {
    players: data ?? [],
    error: error instanceof Error ? error : undefined,
    isLoading,
    isValidating,
    refresh: () => {
      void mutate()
    },
  }
}

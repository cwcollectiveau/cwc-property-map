import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import type { DailyClaimApiResult, SessionUser } from './auth-types'

const SESSION_COOKIE = 'mcw_session'
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30
const DAILY_RESET_MS = 24 * 60 * 60 * 1000

export class AuthServiceError extends Error {
  status: number

  constructor(message: string, status = 400) {
    super(message)
    this.name = 'AuthServiceError'
    this.status = status
  }
}

type JsonRecord = Record<string, unknown>

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function getAuthUrl() {
  const raw = process.env.APPS_SCRIPT_AUTH_URL?.trim()
  if (!raw) {
    throw new AuthServiceError(
      'Sign-in is not configured yet. Add APPS_SCRIPT_AUTH_URL to the project environment variables.',
      503,
    )
  }
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('unsupported protocol')
    return url.toString()
  } catch {
    throw new AuthServiceError('APPS_SCRIPT_AUTH_URL is not a valid URL.', 503)
  }
}

/**
 * Expected Apps Script contract: POST JSON with an `action` field plus the
 * action's payload. Responses may be flat (`{ ok, playerId }`) or wrapped
 * (`{ ok, player: {...} }` / `{ success, data: {...} }`).
 */
async function appsScriptRequest(action: string, payload: JsonRecord) {
  const url = getAuthUrl()
  let response: Response
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ action, ...payload }),
      cache: 'no-store',
      redirect: 'follow',
      signal: AbortSignal.timeout(15_000),
    })
  } catch (error) {
    const name = error instanceof Error ? error.name : ''
    if (name === 'TimeoutError' || name === 'AbortError') {
      throw new AuthServiceError('The sign-in service timed out. Please try again.', 504)
    }
    throw new AuthServiceError('Could not reach the sign-in service. Please try again.', 502)
  }

  const text = await response.text()
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new AuthServiceError('The sign-in service returned an unexpected response.', 502)
  }
  if (!isRecord(data)) {
    throw new AuthServiceError('The sign-in service returned an unexpected response.', 502)
  }
  if (!response.ok) {
    const message = messageFrom(data)
    throw new AuthServiceError(message || 'The sign-in service rejected the request.', 502)
  }
  return data
}

function searchRoots(data: JsonRecord) {
  const roots: JsonRecord[] = [data]
  for (const key of ['data', 'result', 'player', 'user', 'profile', 'account']) {
    const value = data[key]
    if (isRecord(value)) roots.push(value)
  }
  return roots
}

function pick(data: JsonRecord, keys: string[]) {
  for (const root of searchRoots(data)) {
    for (const key of keys) {
      if (root[key] !== undefined && root[key] !== null && root[key] !== '') return root[key]
    }
  }
  return undefined
}

function pickString(data: JsonRecord, keys: string[]) {
  for (const root of searchRoots(data)) {
    for (const key of keys) {
      const value = root[key]
      if (typeof value === 'string' && value.trim() !== '') return value.trim()
      if (typeof value === 'number' && Number.isFinite(value)) return String(value)
    }
  }
  return ''
}

function pickNumber(data: JsonRecord, keys: string[]) {
  for (const root of searchRoots(data)) {
    for (const key of keys) {
      const value = root[key]
      if (typeof value === 'number' && Number.isFinite(value)) return value
      if (typeof value === 'string' && value.trim() !== '') {
        const parsed = Number.parseFloat(value.replace(/[^0-9.-]/g, ''))
        if (Number.isFinite(parsed)) return parsed
      }
    }
  }
  return undefined
}

function messageFrom(data: JsonRecord) {
  return pickString(data, ['message', 'error', 'errorMessage', 'msg', 'reason', 'detail'])
}

function successFlag(data: JsonRecord) {
  for (const root of searchRoots(data)) {
    for (const key of ['ok', 'success']) {
      if (typeof root[key] === 'boolean') return root[key] as boolean
    }
  }
  const status = pickString(data, ['status', 'result']).toLowerCase()
  if (['error', 'failed', 'fail'].includes(status)) return false
  return true
}

function assertSuccess(data: JsonRecord, fallback: string) {
  if (!successFlag(data)) {
    throw new AuthServiceError(messageFrom(data) || fallback, 400)
  }
  return data
}

function normalizePlayerId(value: string) {
  const trimmed = value.trim()
  if (/^\d+$/.test(trimmed)) return `P${trimmed.padStart(3, '0')}`
  return trimmed.toUpperCase()
}

function userFrom(data: JsonRecord): SessionUser | null {
  const rawId = pickString(data, [
    'playerId',
    'player_id',
    'playerID',
    'id',
    'Player ID',
  ])
  if (!rawId) return null
  const playerId = normalizePlayerId(rawId)
  if (!/^P\d{3,}$/.test(playerId)) return null

  const displayName =
    pickString(data, ['displayName', 'display_name', 'name', 'playerName', 'Player name']) ||
    playerId
  const email = pickString(data, ['email', 'Email', 'playerEmail', 'player_email'])
  const liquid = pickNumber(data, [
    'liquid',
    'liquidBalance',
    'liquid_balance',
    'balance',
    'Liquid C$ Balance',
  ])

  return {
    playerId,
    displayName,
    email,
    ...(liquid !== undefined ? { liquid } : {}),
  }
}

function parseTimestamp(value: unknown) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    // Accept seconds or milliseconds since epoch.
    return value < 1e12 ? value * 1000 : value
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const numeric = Number(value)
    if (Number.isFinite(numeric)) return numeric < 1e12 ? numeric * 1000 : numeric
    const parsed = Date.parse(value)
    if (Number.isFinite(parsed)) return parsed
  }
  return undefined
}

function nextClaimFrom(data: JsonRecord) {
  const direct = parseTimestamp(
    pick(data, [
      'nextClaimAt',
      'next_claim_at',
      'nextEligibleAt',
      'next_eligible_at',
      'nextClaim',
      'next_claim',
      'eligibleAt',
      'resetAt',
    ]),
  )
  if (direct !== undefined) return new Date(direct).toISOString()
  const lastClaim = parseTimestamp(
    pick(data, ['lastClaimAt', 'last_claim_at', 'claimedAt', 'claimed_at', 'claimTime']),
  )
  return new Date((lastClaim ?? Date.now()) + DAILY_RESET_MS).toISOString()
}

function sessionKey() {
  const explicit = process.env.AUTH_SESSION_SECRET?.trim()
  const source = explicit || `mcw-session-v1:${process.env.APPS_SCRIPT_AUTH_URL?.trim() ?? ''}`
  return createHash('sha256').update(source).digest()
}

function signSession(user: SessionUser) {
  const payload = {
    sub: user.playerId,
    name: user.displayName,
    email: user.email,
    liquid: user.liquid,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  }
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const signature = createHmac('sha256', sessionKey()).update(encoded).digest('base64url')
  return `${encoded}.${signature}`
}

function verifySessionToken(token: string): SessionUser | null {
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [encoded, signature] = parts
  const expected = createHmac('sha256', sessionKey()).update(encoded).digest('base64url')
  const given = Buffer.from(signature)
  const wanted = Buffer.from(expected)
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) return null

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as JsonRecord
    const playerId = typeof payload.sub === 'string' ? payload.sub : ''
    const exp = typeof payload.exp === 'number' ? payload.exp : 0
    if (!playerId || exp <= Math.floor(Date.now() / 1000)) return null
    const liquid = typeof payload.liquid === 'number' ? payload.liquid : undefined
    return {
      playerId,
      displayName: typeof payload.name === 'string' && payload.name ? payload.name : playerId,
      email: typeof payload.email === 'string' ? payload.email : '',
      ...(liquid !== undefined ? { liquid } : {}),
    }
  } catch {
    return null
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (!token) return null
  return verifySessionToken(token)
}

export async function setSessionCookie(user: SessionUser) {
  const store = await cookies()
  store.set(SESSION_COOKIE, signSession(user), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  })
}

export async function clearSessionCookie() {
  const store = await cookies()
  store.set(SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  })
}

export async function loginWithPassword(identifier: string, password: string) {
  const payload: JsonRecord = { identifier, password }
  if (identifier.includes('@')) payload.email = identifier
  else payload.playerId = normalizePlayerId(identifier)

  const data = await appsScriptRequest('login', payload)
  assertSuccess(data, 'Those details did not match a player account.')
  const user = userFrom(data)
  if (!user) {
    throw new AuthServiceError('Signed in, but the auth service did not return a Player ID.', 502)
  }
  return user
}

export async function registerPlayer(displayName: string, email: string, password: string) {
  const data = await appsScriptRequest('register', {
    displayName,
    name: displayName,
    email,
    password,
  })
  assertSuccess(data, 'Could not create your account. Please try again.')
  const user = userFrom(data)
  if (!user) {
    throw new AuthServiceError(
      'Account created, but the auth service did not return a Player ID.',
      502,
    )
  }
  return user
}

export async function requestPasswordReset(email: string) {
  const data = await appsScriptRequest('forgot', { email })
  assertSuccess(data, 'Could not send a reset code. Please try again.')
  return messageFrom(data) || 'If that email is registered, a 6-digit reset code is on its way.'
}

export async function resetPassword(email: string, code: string, password: string) {
  const data = await appsScriptRequest('reset', { email, code, resetCode: code, password })
  assertSuccess(data, 'That reset code could not be used. Request a new one and try again.')
  return messageFrom(data) || 'Password updated. You can sign in now.'
}

export async function claimDailyBonus(playerId: string): Promise<DailyClaimApiResult> {
  const data = await appsScriptRequest('dailyClaim', {
    playerId,
    player_id: playerId,
  })
  const message = messageFrom(data)
  const alreadyClaimed =
    pick(data, ['alreadyClaimed', 'already_claimed', 'already']) === true ||
    pickString(data, ['code', 'status']).toLowerCase().includes('already') ||
    (!successFlag(data) && /already|claimed today|24\s*h|next claim/i.test(message))

  if (alreadyClaimed) {
    return {
      ok: true,
      claimed: false,
      alreadyClaimed: true,
      nextClaimAt: nextClaimFrom(data),
    }
  }

  assertSuccess(data, 'Could not claim your daily C$1. Please try again.')
  const balance = pickNumber(data, [
    'balance',
    'liquid',
    'liquidBalance',
    'liquid_balance',
    'newBalance',
    'Liquid C$ Balance',
  ])
  return {
    ok: true,
    claimed: true,
    nextClaimAt: nextClaimFrom(data),
    ...(balance !== undefined ? { balance } : {}),
  }
}

export function authErrorResponse(error: unknown) {
  if (error instanceof AuthServiceError) {
    return NextResponse.json({ ok: false, error: error.message }, { status: error.status })
  }
  console.error('[v0] auth route error:', error instanceof Error ? error.message : error)
  return NextResponse.json(
    { ok: false, error: 'Something went wrong. Please try again.' },
    { status: 500 },
  )
}

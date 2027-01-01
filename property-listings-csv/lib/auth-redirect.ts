export function safeNextPath(value: string | string[] | undefined, fallback = '/street') {
  const raw = Array.isArray(value) ? value[0] : value
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/api')) return fallback
  return raw
}

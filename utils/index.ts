// ─── Currency formatting ───────────────────────────────────────────────────────
export function formatPrice(price: number, symbol = '£'): string {
  if (price >= 1_000_000)
    return `${symbol}${(price / 1_000_000).toFixed(price % 1_000_000 === 0 ? 0 : 2)}m`
  if (price >= 1_000)
    return `${symbol}${(price / 1_000).toFixed(price % 1_000 === 0 ? 0 : 0)}k`
  return `${symbol}${price.toLocaleString()}`
}

export function formatPriceFull(price: number, symbol = '£'): string {
  return `${symbol}${price.toLocaleString('en-GB')}`
}

// ─── Date formatting ──────────────────────────────────────────────────────────
export function timeAgo(dateStr: string): string {
  const date = new Date(dateStr)
  const now  = new Date()
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (diff < 60)     return 'Just now'
  if (diff < 3600)   return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400)  return `${Math.floor(diff / 3600)}h ago`
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric'
  })
}

// ─── Property helpers ─────────────────────────────────────────────────────────
export function formatSize(value?: number, unit?: string): string {
  if (!value) return '—'
  return `${value.toLocaleString()} ${unit ?? 'sqft'}`
}

export function getPropertyBadgeClass(status: string): string {
  switch (status) {
    case 'Active':     return 'badge-success'
    case 'UnderOffer': return 'badge-gold'
    case 'Sold':       return 'badge-dark'
    default:           return 'badge-surface'
  }
}

// ─── Parse country attributes JSON ───────────────────────────────────────────
export function parseCountryAttributes(json?: string): Record<string, string> {
  if (!json) return {}
  try { return JSON.parse(json) }
  catch { return {} }
}

// ─── Error message extractor ──────────────────────────────────────────────────
export function getErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'response' in error) {
    const axiosError = error as {
      response?: {
        status?: number
        data?: { error?: string; title?: string; errors?: Record<string, string[]> }
      }
    }
    const data = axiosError.response?.data
    const status = axiosError.response?.status

    // ASP.NET validation errors (422/400 with errors object)
    if (data?.errors) {
      const messages = Object.values(data.errors).flat().join(', ')
      return messages || 'Validation failed'
    }
    // Our custom error format: { error: "..." }
    if (data?.error) return data.error
    // ASP.NET default format: { title: "..." }
    if (data?.title) return data.title
    // HTTP status fallback
    if (status === 401) return 'You are not authorised. Please log in again.'
    if (status === 403) return 'You do not have permission to do this.'
    if (status === 404) return 'Resource not found.'
    if (status === 500) return 'Server error. Check the API logs.'
    return `Request failed (HTTP ${status})`
  }
  if (error instanceof Error) return error.message
  return 'Something went wrong'
}

// Log full error details to console for debugging
export function logError(context: string, error: unknown): void {
  if (error && typeof error === 'object' && 'response' in error) {
    const e = error as { response?: { status?: number; data?: unknown; config?: { url?: string; method?: string } } }
    console.error(`[${context}] HTTP ${e.response?.status} on ${e.response?.config?.url ?? ''}`, e.response?.data)
  } else {
    console.error(`[${context}]`, error)
  }
}

// ─── Class name helper ────────────────────────────────────────────────────────
export function cx(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}

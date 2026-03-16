export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—'
  try {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  } catch {
    return dateStr
  }
}

export function formatDateShort(dateStr: string | null | undefined): string {
  if (!dateStr) return '—'
  try {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return dateStr
  }
}

export function toISODateString(date: Date): string {
  return date.toISOString().split('T')[0]
}

export function todayISO(): string {
  return toISODateString(new Date())
}

export function calculateAge(birthDateStr: string | null): string {
  if (!birthDateStr) return '—'
  try {
    const birth = new Date(birthDateStr)
    const now = new Date()
    const diffMs = now.getTime() - birth.getTime()
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffDays < 30) return `${diffDays}d`
    const months = Math.floor(diffDays / 30)
    if (months < 12) return `${months}mo`
    const years = Math.floor(months / 12)
    const remMonths = months % 12
    if (remMonths === 0) return `${years}y`
    return `${years}y ${remMonths}mo`
  } catch {
    return '—'
  }
}

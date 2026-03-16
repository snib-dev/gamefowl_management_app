import { BirdBloodline } from '../types/database'

// Normalize a bloodline name for comparison: trim whitespace, lowercase
function normalizeKey(name: string): string {
  return name.trim().toLowerCase()
}

export function calculateOffspringBloodlines(
  sire: BirdBloodline[],
  dam: BirdBloodline[]
): Omit<BirdBloodline, 'id' | 'bird_id'>[] {
  // Map from normalized key → { canonical display name, total bp }
  // Canonical name = first occurrence wins (sire takes priority)
  const bpMap: Record<string, number> = {}
  const nameMap: Record<string, string> = {}

  for (const entry of [...sire, ...dam]) {
    const key = normalizeKey(entry.bloodline_name)
    if (!nameMap[key]) nameMap[key] = entry.bloodline_name.trim()
  }

  for (const entry of sire) {
    const key = normalizeKey(entry.bloodline_name)
    bpMap[key] = (bpMap[key] || 0) + Math.floor(entry.percentage_bp / 2)
  }
  for (const entry of dam) {
    const key = normalizeKey(entry.bloodline_name)
    bpMap[key] = (bpMap[key] || 0) + Math.floor(entry.percentage_bp / 2)
  }

  // Rounding correction: total must equal exactly 10000
  const entries = Object.entries(bpMap).filter(([, v]) => v > 0)
  const total = entries.reduce((sum, [, v]) => sum + v, 0)
  const diff = 10000 - total
  if (diff !== 0 && entries.length > 0) {
    entries.sort((a, b) => b[1] - a[1])
    bpMap[entries[0][0]] += diff
  }

  return Object.entries(bpMap)
    .filter(([, v]) => v > 0)
    .map(([key, bp]) => ({ bloodline_name: nameMap[key], percentage_bp: bp }))
    .sort((a, b) => b.percentage_bp - a.percentage_bp)
}

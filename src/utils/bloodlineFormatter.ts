import { BLOODLINE_COLORS } from '../constants'

export function bpToLabel(bp: number): string {
  const map: Record<number, string> = {
    10000: 'Pureline',
    9375: '15/16',
    8750: '7/8',
    7500: '3/4',
    6250: '5/8',
    5000: '1/2',
    3750: '3/8',
    2500: '1/4',
    1250: '1/8',
    625: '1/16',
  }
  return map[bp] ?? `${(bp / 100).toFixed(1)}%`
}

export function getBpFromLabel(label: string): number | null {
  const reverseMap: Record<string, number> = {
    Pureline: 10000,
    '15/16': 9375,
    '7/8': 8750,
    '3/4': 7500,
    '5/8': 6250,
    '1/2': 5000,
    '3/8': 3750,
    '1/4': 2500,
    '1/8': 1250,
    '1/16': 625,
  }
  if (reverseMap[label] !== undefined) return reverseMap[label]
  const pct = parseFloat(label)
  if (!isNaN(pct)) return Math.round(pct * 100)
  return null
}

function hashStringToColor(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
    hash = hash & hash
  }
  const hue = Math.abs(hash) % 360
  return `hsl(${hue}, 60%, 50%)`
}

export function getBloodlineColor(name: string): string {
  return BLOODLINE_COLORS[name] ?? hashStringToColor(name)
}

export function formatBloodlineSummary(
  bloodlines: Array<{ bloodline_name: string; percentage_bp: number }>
): string {
  if (bloodlines.length === 0) return 'Unknown'
  return bloodlines
    .sort((a, b) => b.percentage_bp - a.percentage_bp)
    .slice(0, 3)
    .map((b) => `${b.bloodline_name} ${bpToLabel(b.percentage_bp)}`)
    .join(', ')
}

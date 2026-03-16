import { BirdStage, BirdStatus } from '../types/database'

export const Colors = {
  background: '#F5F4F0',
  surface: '#FFFFFF',
  primary: '#1C1917',
  accent: '#C2410C',
  accentLight: '#FEF3C7',
  text: '#1C1917',
  subText: '#78716C',
  border: '#E7E5E4',
  success: '#15803D',
  danger: '#DC2626',
  warning: '#D97706',
  info: '#0EA5E9',
}

export const BLOODLINE_COLORS: Record<string, string> = {
  Sweater: '#EF4444',
  Kelso: '#3B82F6',
  Hatch: '#F59E0B',
  Roundhead: '#10B981',
  Claret: '#8B5CF6',
  Lemon: '#EAB308',
  Albany: '#06B6D4',
  Blueface: '#6366F1',
  Radio: '#EC4899',
  Butcher: '#84CC16',
  'McLean Hatch': '#F97316',
  Grey: '#6B7280',
  Asil: '#92400E',
  Shamo: '#B45309',
  Whitehackle: '#0EA5E9',
  'Brown Red': '#B45309',
  Spangler: '#7C3AED',
  Leiper: '#059669',
  'Yellow Leg Hatch': '#CA8A04',
  Peruvian: '#DC2626',
  Dom: '#4F46E5',
  Talisayin: '#0F766E',
}

export const KNOWN_BLOODLINES = [
  'Sweater',
  'Kelso',
  'Hatch',
  'Roundhead',
  'Claret',
  'Lemon',
  'Albany',
  'Blueface',
  'Radio',
  'Butcher',
  'McLean Hatch',
  'Grey',
  'Asil',
  'Shamo',
  'Whitehackle',
  'Brown Red',
  'Spangler',
  'Leiper',
  'Yellow Leg Hatch',
  'Peruvian',
  'Dom',
  'Talisayin',
]

export const STAGE_LABELS: Record<BirdStage, string> = {
  chick: 'Chick',
  stag: 'Stag',
  pullet: 'Pullet',
  broodstag: 'Broodstag',
  broodpullet: 'Broodpullet',
  broodcock: 'Broodcock',
  broodhen: 'Broodhen',
  battlecock: 'Battlecock',
}

export const STAGE_COLORS: Record<BirdStage, string> = {
  chick: '#FDE68A',
  stag: '#BBF7D0',
  pullet: '#FBCFE8',
  broodstag: '#A7F3D0',
  broodpullet: '#F9A8D4',
  broodcock: '#BFDBFE',
  broodhen: '#DDD6FE',
  battlecock: '#FED7AA',
}

export const STAGE_TEXT_COLORS: Record<BirdStage, string> = {
  chick: '#92400E',
  stag: '#065F46',
  pullet: '#9D174D',
  broodstag: '#047857',
  broodpullet: '#BE185D',
  broodcock: '#1E40AF',
  broodhen: '#5B21B6',
  battlecock: '#C2410C',
}

export const STATUS_LABELS: Record<BirdStatus, string> = {
  active: 'Active',
  for_breeding: 'For Breeding',
  for_conditioning: 'For Conditioning',
  for_sale: 'For Sale',
  sold: 'Sold',
  dead: 'Dead',
  culled: 'Culled',
}

export const STATUS_COLORS: Record<BirdStatus, string> = {
  active: '#15803D',
  for_breeding: '#1D4ED8',
  for_conditioning: '#D97706',
  for_sale: '#7C3AED',
  sold: '#6B7280',
  dead: '#DC2626',
  culled: '#9CA3AF',
}

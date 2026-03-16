export type BirdStage = 'chick' | 'stag' | 'pullet' | 'broodstag' | 'broodpullet' | 'broodcock' | 'broodhen' | 'battlecock'
export type BirdStatus = 'active' | 'for_breeding' | 'for_conditioning' | 'for_sale' | 'sold' | 'dead' | 'culled'
export type OriginType = 'bred' | 'acquired'

export interface Bird {
  id: string
  user_id: string
  farm_id: string
  band_number: string
  name: string | null
  sex: 'cock' | 'hen'
  stage: BirdStage
  status: BirdStatus
  origin_type: OriginType
  birth_date: string | null
  leg_color: string | null
  photo_local_uri: string | null
  notes: string | null
  sire_id: string | null
  dam_id: string | null
  hatch_batch_id: string | null
  // Origin / provenance details (all optional)
  breeder_name: string | null
  breeder_contact: string | null
  source_farm: string | null
  acquisition_date: string | null
  acquisition_method: string | null
  purchase_price: string | null
  origin_notes: string | null
  created_at: string
  updated_at: string
}

export interface BirdBloodline {
  id: string
  bird_id: string
  bloodline_name: string
  percentage_bp: number
}

export interface Farm {
  id: string
  user_id: string
  name: string
  location: string | null
  description: string | null
  created_at: string
  updated_at: string
}

export interface Pairing {
  id: string
  user_id: string
  farm_id: string
  broodcock_id: string
  broodhen_id: string
  pairing_code: string
  pairing_date: string
  status: 'active' | 'closed'
  notes: string | null
  created_at: string
  updated_at: string
}

export interface HatchBatch {
  id: string
  user_id: string
  farm_id: string
  pairing_id: string
  hatch_date: string
  hatched_count: number
  notes: string | null
  created_at: string
  updated_at: string
}

export interface UserProfile {
  id: string
  display_name: string
  email: string
  subscription_tier: 'free' | 'breeder' | 'gamefarm'
}

export interface PedigreeNodeData {
  bird: Bird
  bloodlines: BirdBloodline[]
  sire?: PedigreeNodeData
  dam?: PedigreeNodeData
}
